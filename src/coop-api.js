import { apiRequest, ApiError } from "./api.js";

const sessionKey = "fragment.coop.session";
const roomCodeKey = "fragment.coop.invite";
const root = "/api/coop";

function readTab(key) {
  try { return JSON.parse(sessionStorage.getItem(key) ?? "null"); }
  catch { return null; }
}

function writeTab(key, value) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* This tab can continue with the credentials held in memory. */ }
}

function validSession(value) {
  return typeof value?.accessToken === "string" && typeof value.refreshToken === "string";
}

export function coopApi() {
  let session = readTab(sessionKey);
  if (!validSession(session)) session = null;
  let invitation = readTab(roomCodeKey);
  let revision = 0;
  let refreshRequest;

  function setSession(next) {
    session = next;
    revision++;
    writeTab(sessionKey, next);
  }

  function setInvitation(next) {
    invitation = next;
    writeTab(roomCodeKey, next);
  }

  function retainSession(result) {
    if (!validSession(result)) throw new ApiError("INVALID_RESPONSE");
    const expiresAt = Date.now() + Number(result.expiresIn ?? 3600) * 1000;
    setSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, expiresAt });
  }

  function call(path, method, payload, token) {
    const options = { method };
    if (payload !== undefined) options.body = JSON.stringify(payload);
    if (token) options.headers = { Authorization: "Bearer " + token };
    return apiRequest(root + path, options).then(response => response?.data ?? response);
  }

  async function refresh() {
    if (!session) throw new ApiError("AUTH_REQUIRED", "", 401);
    if (refreshRequest) return refreshRequest;
    const expectedRevision = revision;
    refreshRequest = (async () => {
      try {
        const result = await call("/auth/refresh", "POST", { refreshToken: session.refreshToken });
        if (revision !== expectedRevision) throw new ApiError("AUTH_REQUIRED", "", 401);
        retainSession(result);
      } catch (error) {
        if (revision === expectedRevision && [400, 401, 403].includes(error.status)) {
          setSession(null);
          setInvitation(null);
        }
        throw error;
      }
    })().finally(() => { refreshRequest = undefined; });
    return refreshRequest;
  }

  async function request(path, method = "GET", payload) {
    if (!session) throw new ApiError("AUTH_REQUIRED", "", 401);
    if (session.expiresAt <= Date.now() + 15000) await refresh();
    const token = session?.accessToken;
    try {
      return await call(path, method, payload, token);
    } catch (error) {
      if (error.status !== 401 || !session) throw error;
      if (session.accessToken === token) await refresh();
      if (!session) throw error;
      return call(path, method, payload, session.accessToken);
    }
  }

  return {
    request,
    configured: () => call("/config", "GET"),
    hasSession: () => Boolean(session),
    inviteFor: id => invitation?.roomId === id ? invitation.code : "",
    rememberInvite: (roomId, code) => setInvitation(roomId && code ? { roomId, code } : null),
    async authenticate(mode, credentials) {
      const result = await call("/auth/" + mode, "POST", credentials);
      if (!result?.confirmationRequired) {
        retainSession(result);
        setInvitation(null);
      }
      return result;
    },
    async logout() {
      const token = session?.accessToken;
      setSession(null);
      setInvitation(null);
      if (token) await call("/auth/logout", "POST", undefined, token);
    },
  };
}
