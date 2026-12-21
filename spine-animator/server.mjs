#!/usr/bin/env node
// Spine Animator local server.
// Serves the editor and lets its prompt box generate animations with your own
// Claude Code login (`claude -p`). No dependencies; Node 18+.
//
//   pnpm animator                 -> http://localhost:5174
//   ANIMATOR_PORT=6000 pnpm animator
//   ANIMATOR_MODEL=opus pnpm animator        (any `claude --model` value)
//   ANIMATOR_EXPORT=game/assets/spine/skeleton.json pnpm animator
//
// Endpoints (localhost only):
//   GET  /api/health    -> { app, claude, root, exportPath }
//   GET  /api/project   -> spine-animator/project.json (editor state, autosaved)
//   PUT  /api/project   -> writes project.json
//   POST /api/generate  -> { prompt } -> runs claude -p, returns { animation }
//   POST /api/export    -> Spine JSON body -> writes ANIMATOR_EXPORT

import http from "node:http";
import { spawn, execFile } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const PORT = Number(process.env.ANIMATOR_PORT || 5174);
const HOST = "127.0.0.1";
const MODEL = process.env.ANIMATOR_MODEL || "";
const CLAUDE_BIN = process.env.CLAUDE_BIN || "claude";
const PROJECT_FILE = join(HERE, "project.json");
const EXPORT_FILE = resolve(ROOT, process.env.ANIMATOR_EXPORT || "spine-animator/export/skeleton.json");
const TIMEOUT_MS = Number(process.env.ANIMATOR_TIMEOUT_MS || 240000);
const MAX_BODY = 8 * 1024 * 1024;
const isWin = process.platform === "win32";

const SYSTEM = [
  "You are an expert Spine 2D skeletal animator working inside a game project.",
  "You answer with a single JSON object and nothing else: no prose, no markdown fences.",
  "Never use tools; everything you need is in the prompt.",
].join(" ");

// ---------- helpers ----------
function send(res, status, body, type = "application/json; charset=utf-8") {
  const data = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(data);
}
function readBody(req) {
  return new Promise((ok, fail) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { fail(new Error("request too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
    req.on("error", fail);
  });
}
function claudeVersion() {
  return new Promise((ok) => {
    execFile(CLAUDE_BIN, ["--version"], { timeout: 15000, shell: isWin }, (err, out) =>
      ok(err ? null : String(out).trim().split(/\s+/)[0] || "unknown"));
  });
}
// Pull the first balanced {...} object out of Claude's text (tolerates code fences or chatter).
function extractJson(text) {
  const s = String(text).replace(/```(?:json)?/gi, "");
  const start = s.indexOf("{");
  if (start < 0) throw new Error("Claude didn't return JSON");
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return JSON.parse(s.slice(start, i + 1));
  }
  throw new Error("Claude's JSON was incomplete");
}

// ---------- Claude Code ----------
function runClaude(prompt, req) {
  return new Promise((ok, fail) => {
    const args = ["-p", "--output-format", "json", "--tools", "", "--no-session-persistence",
      "--permission-prompts", "none", "--append-system-prompt", SYSTEM];
    if (MODEL) args.push("--model", MODEL);
    const child = spawn(CLAUDE_BIN, args, { cwd: ROOT, shell: isWin, stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "", done = false;
    const finish = (fn, v) => { if (done) return; done = true; clearTimeout(timer); fn(v); };
    const timer = setTimeout(() => { child.kill("SIGTERM"); finish(fail, new Error(`Claude Code took longer than ${TIMEOUT_MS / 1000}s`)); }, TIMEOUT_MS);
    // Browser pressed Stop (or closed the tab): stop Claude too.
    req.on("close", () => { if (!done) { child.kill("SIGTERM"); finish(fail, Object.assign(new Error("cancelled"), { cancelled: true })); } });
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => finish(fail, new Error(e.code === "ENOENT" ? "the `claude` command wasn't found on PATH" : e.message)));
    child.on("close", (code) => {
      if (done) return;
      let text = out;
      try {
        const r = JSON.parse(out);
        if (r.is_error) return finish(fail, new Error(r.result || r.subtype || "Claude Code reported an error"));
        text = r.result ?? out;
      } catch { /* plain text output */ }
      if (code !== 0 && !text.trim()) return finish(fail, new Error((err || `claude exited with code ${code}`).trim().slice(0, 400)));
      try { finish(ok, extractJson(text)); } catch (e) { finish(fail, e); }
    });
    child.stdin.end(prompt);
  });
}

// ---------- server ----------
let busy = false;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return send(res, 200, await readFile(join(HERE, "index.html")), "text/html; charset=utf-8");
    }
    if (url.pathname === "/api/health") {
      return send(res, 200, { app: "spine-animator", claude: await claudeVersion(), root: ROOT, exportPath: relative(ROOT, EXPORT_FILE), model: MODEL || "default" });
    }
    if (url.pathname === "/api/project" && req.method === "GET") {
      try { return send(res, 200, await readFile(PROJECT_FILE, "utf8")); }
      catch { return send(res, 404, { error: "no project yet" }); }
    }
    if (url.pathname === "/api/project" && req.method === "PUT") {
      const body = await readBody(req);
      const d = JSON.parse(body);
      if (!Array.isArray(d.bones) || !Array.isArray(d.anims)) return send(res, 400, { error: "not an animator project" });
      await writeFile(PROJECT_FILE, JSON.stringify(d, null, 1) + "\n");
      return send(res, 200, { ok: true });
    }
    if (url.pathname === "/api/export" && req.method === "POST") {
      const body = await readBody(req);
      const d = JSON.parse(body);
      if (!Array.isArray(d.bones)) return send(res, 400, { error: "not Spine skeleton JSON" });
      await mkdir(dirname(EXPORT_FILE), { recursive: true });
      await writeFile(EXPORT_FILE, JSON.stringify(d, null, 2) + "\n");
      console.log(`  exported -> ${relative(ROOT, EXPORT_FILE)}`);
      return send(res, 200, { ok: true, path: relative(ROOT, EXPORT_FILE) });
    }
    if (url.pathname === "/api/generate" && req.method === "POST") {
      if (busy) return send(res, 429, { error: "a generation is already running" });
      const { prompt } = JSON.parse(await readBody(req));
      if (!prompt || typeof prompt !== "string") return send(res, 400, { error: "missing prompt" });
      busy = true;
      const t0 = Date.now();
      console.log("  generating with Claude Code…");
      try {
        const animation = await runClaude(prompt, req);
        console.log(`  done in ${((Date.now() - t0) / 1000).toFixed(1)}s: ${animation.name || "animation"}`);
        return send(res, 200, { animation });
      } catch (e) {
        if (!e.cancelled) console.log(`  failed: ${e.message}`);
        if (!res.writableEnded && !res.destroyed) return send(res, 502, { error: e.message });
      } finally { busy = false; }
      return;
    }
    send(res, 404, { error: "not found" });
  } catch (e) {
    if (!res.writableEnded) send(res, 500, { error: e.message });
  }
});

server.listen(PORT, HOST, async () => {
  const v = await claudeVersion();
  console.log(`\n  Spine Animator  ->  http://localhost:${PORT}\n`);
  console.log(v ? `  Claude Code ${v} ready${MODEL ? ` (model: ${MODEL})` : ""}` : "  ! `claude` not found: install Claude Code and run `claude` once to sign in");
  console.log(`  project : ${relative(ROOT, PROJECT_FILE)}`);
  console.log(`  export  : ${relative(ROOT, EXPORT_FILE)}\n`);
});
