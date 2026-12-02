/**
 * Zero-dependency static server for local development.
 *
 *   npm run dev            -> http://localhost:4173
 *   npm run dev -- --port 5000
 *
 * It serves the repository root, falls back to 404.html, and never caches so
 * edits show up on refresh.
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 && args[index + 1] ? args[index + 1] : fallback;
};

const port = Number(flag("port", process.env.PORT || 4173));
const host = flag("host", "127.0.0.1");
const root = resolve(flag("dir", "."));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2"
};

/** Resolve a URL path to a file inside `root`, or null when it escapes. */
function safeJoin(rootDir, urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const candidate = normalize(join(rootDir, decoded));
  return candidate.startsWith(rootDir) ? candidate : null;
}

async function send(req, res, filePath, status = 200) {
  const type = MIME[extname(filePath).toLowerCase()] || "application/octet-stream";
  const raw = await readFile(filePath);
  const compressible = /^(text\/|application\/(json|xml|manifest\+json)|image\/svg\+xml)/.test(type);
  const gzip = compressible && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  const body = gzip ? gzipSync(raw) : raw;

  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...(gzip ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : {})
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const requestPath = req.url === "/" ? "/index.html" : req.url;
  let target = safeJoin(root, requestPath);

  if (!target) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const info = await stat(target);
    if (info.isDirectory()) target = join(target, "index.html");
    await send(req, res, target);
  } catch {
    try {
      await send(req, res, join(root, "404.html"), 404);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    }
  }
});

server.listen(port, host, () => {
  console.log(`goodbar. running at http://${host}:${port}`);
  console.log(`serving ${root}`);
});
