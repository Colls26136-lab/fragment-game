import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { getPublicMission, missions, normalizeAnswer } from "./missions.js";

import { missionFamily } from "./families.js";
import { soloEdition, editionCount } from "./variants.js";
import { evaluateAnswer } from "./solutions.js";
import { coopRouter } from "./coop.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const clientOrigin = process.env.CLIENT_ORIGIN ?? process.env.RENDER_EXTERNAL_URL ?? "http://localhost:5173";
const allowedOrigins = new Set([clientOrigin]);
if (process.env.NODE_ENV !== "production") {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}
const rootDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(rootDir, "..");
const distDir = path.join(projectDir, "dist");

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  const origin = req.get("origin");
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ code: "ORIGIN_FORBIDDEN", error: "Origin is not allowed." });
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});
app.use(express.json({ limit: "4kb", strict: true }));
app.use("/api/coop", coopRouter());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/missions", (_req, res) => {
  const catalog = missions.map(mission => {
    const localizations = Object.fromEntries(Object.entries(mission.localizations ?? {}).map(([locale, value]) => {
      const { title, category, difficulty, description } = value;
      return [locale, { title, category, difficulty, description }];
    }));
    return { ...getPublicMission(mission), family: missionFamily(mission.id), editionCount: editionCount(mission.id), localizations };
  });
  res.json({ missions: catalog });
});

app.get("/api/missions/:id/solo", (req, res) => {
  const mission = missions.find(({ id }) => id === req.params.id);
  if (!mission) {
    return res.status(404).json({ code: "MISSION_NOT_FOUND", error: "Mission not found." });
  }

  const edition = soloEdition(mission, req.query.edition ?? 0);
  if (!edition) return res.status(400).json({ code: "INVALID_EDITION" });
  const locale = ["fr", "ja"].includes(req.query.lang) ? req.query.lang : "en";
  function soloContent(language) {
    const { title, category, prompt, fragments, answerHint } = {
      ...mission, ...mission.localizations?.[language],
    };
    return { id: mission.id, title, category, prompt: edition.prompt?.[language] ?? prompt, fragments: req.query.edition === undefined && fragments ? fragments : edition.clues[language], answerHint };
  }
  const payload = { mission: soloContent(locale), variantId: edition.variantId, contentVersion: edition.contentVersion, tool: edition.tool };
  if (req.query.translations === "1") {
    payload.translations = Object.fromEntries(["en", "fr", "ja"].map(lang => [lang, soloContent(lang)]));
  }
  res.json(payload);
});

app.post("/api/missions/:id/answer", (req, res) => {
  const mission = missions.find(({ id }) => id === req.params.id);
  if (!mission) {
    return res.status(404).json({ code: "MISSION_NOT_FOUND", error: "Mission not found." });
  }
  if (typeof req.body?.answer !== "string" || req.body.answer.length > 120) {
    return res.status(400).json({ code: "INVALID_ANSWER", error: "Enter an answer of up to 120 characters." });
  }

  const answer = normalizeAnswer(req.body.answer);
  if (!answer) {
    return res.status(400).json({ code: "BLANK_ANSWER", error: "Enter an answer before submitting." });
  }

  if (req.body.edition !== undefined || typeof mission.answer !== "string") {
    const edition = soloEdition(mission, req.body.edition === undefined ? 0 : req.body.edition);
    if (!edition) return res.status(400).json({ code: "INVALID_EDITION" });
    if (req.body.contentVersion !== undefined && req.body.contentVersion !== edition.contentVersion)
      return res.status(409).json({ code: "CONTENT_VERSION_MISMATCH" });
    return res.json(req.body.proposal === undefined ? edition.evaluate(answer) : edition.evaluateProposal(req.body.proposal));
  }
  res.json(evaluateAnswer(mission, answer));
});

if (existsSync(distDir)) {
  app.use(express.static(distDir, { index: false, maxAge: "1h" }));
  app.get("/{*path}", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ code: "INVALID_JSON", error: "Request body must be valid JSON." });
  }
  if (error.type === "entity.too.large") return res.status(413).json({ code: "INVALID_ANSWER" });
  console.error("Unhandled request error:", error.name);
  res.status(500).json({ error: "The request could not be completed." });
});

app.listen(port, error => {
  if (error) {
    console.error("FRAGMENT could not listen:", error.code);
    process.exitCode = 1;
    return;
  }
  console.log(`FRAGMENT API listening on port ${port}`);
});
