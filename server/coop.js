import { createHash } from "node:crypto";
import express from "express";
import { createCoopPuzzle } from "./coop-puzzle.js";
import { normalizeAnswer } from "./missions.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const invite = /^(?:[0-9a-f]{16}|[0-9a-f]{4}(?:-[0-9a-f]{4}){3})$/i;
const errors = {
  INVALID_REQUEST: 400,
  INVALID_CODE: 400,
  INVALID_ANSWER: 400,
  ROOM_NOT_FOUND: 404,
  ROOM_HOST_REQUIRED: 403,
  ROOM_FULL: 409,
  ROOM_NOT_OPEN: 409,
  ROOM_ALREADY_ACTIVE: 409,
  ROOM_NOT_READY: 409,
  ROUND_NOT_ACTIVE: 409,
  ROOM_CLOSED: 409,
  RECONNECT_EXPIRED: 409,
  ROOM_RATE_LIMITED: 429,
};
const AUTH_CACHE_LIMIT = 512;
const AUTH_MAX_AGE_MS = 60_000;

function settings(env) {
  const publicKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  const serviceKey = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env.SUPABASE_URL || !publicKey || !serviceKey) return null;
  try {
    const url = new URL(env.SUPABASE_URL);
    const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (!(url.protocol === "https:" || localHttp) || url.username || url.password || url.search || url.hash) return null;
    return { base: url.href.replace(/\/$/, ""), publicKey, serviceKey };
  } catch {
    return null;
  }
}

function bearer(req) {
  return /^Bearer ([\w.-]{1,8192})$/i.exec(req.get("authorization") ?? "")?.[1];
}

function expiresAt(token) {
  try {
    const body = token.split(".")[1];
    const { exp } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return Number.isFinite(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function error(res, status, code) {
  return res.status(status).json({ code });
}

function session(data) {
  if (typeof data?.access_token !== "string" || typeof data.refresh_token !== "string") return null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
    userId: data.user?.id,
  };
}

export function coopRouter(env = process.env, fetcher = fetch) {
  const config = settings(env);
  const router = express.Router();
  const identities = new Map();
  const tokenKey = token => createHash("sha256").update(token).digest("hex");

  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  router.get("/config", (_req, res) => res.json({ enabled: Boolean(config) }));
  router.use((_req, res, next) => {
    if (!config) return error(res, 503, "COOP_UNAVAILABLE");
    next();
  });

  async function request(path, { key = config.publicKey, token, body, method } = {}) {
    const headers = { apikey: key };
    if (token) headers.Authorization = "Bearer " + token;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetcher(config.base + path, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    return { status: response.status, ok: response.ok, data: await response.json().catch(() => null) };
  }

  function authError(res, response, action) {
    if (response.status === 429) return error(res, 429, "AUTH_RATE_LIMITED");
    if (response.status === 401 || response.status === 400 || response.status === 422 || response.status === 403) {
      const upstream = response.data?.error_code ?? response.data?.code;
      if (upstream === "email_not_confirmed") return error(res, 403, "AUTH_EMAIL_UNCONFIRMED");
      if (action === "signup") return error(res, 400, "AUTH_SIGNUP_REJECTED");
      return error(res, 401, action === "signin" ? "AUTH_BAD_CREDENTIALS" : "AUTH_REQUIRED");
    }
    return error(res, 503, "COOP_UNAVAILABLE");
  }

  for (const action of ["signup", "signin"]) {
    router.post("/auth/" + action, async (req, res) => {
      const { email, password } = req.body ?? {};
      if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
          || typeof password !== "string" || password.length === 0 || password.length > 256) {
        return error(res, 400, "AUTH_INVALID_INPUT");
      }
      const path = action === "signup" ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password";
      const result = await request(path, { body: { email: email.trim(), password } });
      if (!result.ok) return authError(res, result, action);
      const tokens = session(result.data);
      if (tokens) return res.json(tokens);
      if (action === "signup" && result.data) return res.json({ confirmationRequired: true });
      return error(res, 503, "COOP_UNAVAILABLE");
    });
  }

  router.post("/auth/refresh", async (req, res) => {
    const token = req.body?.refreshToken;
    if (typeof token !== "string" || token.length < 1 || token.length > 2048) return error(res, 400, "AUTH_INVALID_INPUT");
    const result = await request("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: token } });
    if (!result.ok) return authError(res, result, "refresh");
    const tokens = session(result.data);
    return tokens ? res.json(tokens) : error(res, 503, "COOP_UNAVAILABLE");
  });

  router.post("/auth/logout", async (req, res) => {
    const token = bearer(req);
    if (!token) return error(res, 401, "AUTH_REQUIRED");
    identities.delete(tokenKey(token));
    const result = await request("/auth/v1/logout?scope=local", { token, method: "POST" });
    if (!result.ok && result.status !== 401 && result.status !== 403) return authError(res, result, "logout");
    return res.json({});
  });

  router.use(async (req, res, next) => {
    const token = bearer(req);
    if (!token) return error(res, 401, "AUTH_REQUIRED");
    const key = tokenKey(token);
    const cached = identities.get(key);
    const now = Date.now();
    if (cached?.until > now) {
      req.coopUser = cached.id;
      return next();
    }
    identities.delete(key);
    const response = await request("/auth/v1/user", { token });
    if (!response.ok) return authError(res, response, "user");
    const { id, is_anonymous: anonymous } = response.data ?? {};
    if (!uuid.test(id ?? "") || anonymous === true) return error(res, 401, "AUTH_REQUIRED");
    // Cache only verified identities and never extend the upstream token lifetime.
    const until = Math.min(now + AUTH_MAX_AGE_MS, expiresAt(token));
    if (until > now) {
      if (identities.size >= AUTH_CACHE_LIMIT) identities.delete(identities.keys().next().value);
      identities.set(key, { id, until });
    }
    req.coopUser = id;
    next();
  });

  async function run(req, res, action, payload = {}) {
    const room = req.params.id ?? null;
    if (room !== null && !uuid.test(room)) return error(res, 400, "INVALID_REQUEST");
    const key = config.serviceKey;
    const result = await request("/rest/v1/rpc/fragment_coop", {
      key,
      token: key.startsWith("sb_secret_") ? undefined : key,
      body: { p_user: req.coopUser, p_action: action, p_room: room, p_payload: payload },
    });
    if (!result.ok) return error(res, 503, "COOP_UNAVAILABLE");
    const code = result.data?.error;
    if (Object.hasOwn(errors, code)) return error(res, errors[code], code);
    if (result.data?.data && typeof result.data.data === "object") {
      return res.status(action === "create" ? 201 : 200).json(result.data.data);
    }
    return error(res, 503, "COOP_UNAVAILABLE");
  }

  router.post("/rooms", (req, res) => run(req, res, "create", createCoopPuzzle()));
  router.post("/rooms/join", (req, res) => {
    const code = req.body?.code;
    if (typeof code !== "string" || !invite.test(code.trim())) return error(res, 400, "INVALID_CODE");
    return run(req, res, "join", { code: code.trim().toUpperCase() });
  });
  router.get("/rooms/current", (req, res) => run(req, res, "current"));
  router.get("/rooms/:id", (req, res) => run(req, res, "view"));
  router.post("/rooms/:id/ready", (req, res) => {
    const ready = req.body?.ready;
    if (typeof ready !== "boolean") return error(res, 400, "INVALID_REQUEST");
    return run(req, res, "ready", { ready });
  });
  router.post("/rooms/:id/start", (req, res) => run(req, res, "start"));
  router.post("/rooms/:id/submit", (req, res) => {
    const value = req.body?.answer;
    const answer = typeof value === "string" && value.length <= 24 ? normalizeAnswer(value) : "";
    if (!/^\d{3}$/.test(answer)) return error(res, 400, "INVALID_ANSWER");
    return run(req, res, "submit", { answer });
  });
  router.post("/rooms/:id/leave", (req, res) => run(req, res, "leave"));
  router.get("/history", (req, res) => run(req, res, "history"));
  router.use((_req, res) => error(res, 404, "INVALID_REQUEST"));
  router.use((_cause, _req, res, _next) => error(res, 503, "COOP_UNAVAILABLE"));
  return router;
}
