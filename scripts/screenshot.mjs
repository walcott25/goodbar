/**
 * Regenerates the marketing screenshots in assets/ without any heavyweight
 * dependency: it drives the local Microsoft Edge / Chrome binary over the
 * Chrome DevTools Protocol.
 *
 * Usage: node scripts/screenshot.mjs
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const EDGE_CANDIDATES = [
  process.env.EDGE_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium"
].filter(Boolean);

const browserPath = EDGE_CANDIDATES.find((candidate) => existsSync(candidate));
if (!browserPath) {
  console.error("No Edge/Chrome binary found. Set EDGE_PATH to your browser executable.");
  process.exit(1);
}

const PORT = 9333;
const profile = mkdtempSync(join(tmpdir(), "goodbar-shots-"));
const pageUrl = pathToFileURL(resolve("index.html")).href;

const browser = spawn(browserPath, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-prefers-reduced-motion",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "about:blank"
], { stdio: "ignore" });

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function waitForEndpoint() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // Browser is still booting.
    }
    await sleep(250);
  }
  throw new Error("Timed out waiting for the DevTools endpoint.");
}

function createClient(wsUrl) {
  const socket = new WebSocket(wsUrl);
  const pending = new Map();
  let id = 0;

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message));
    else entry.resolve(message.result);
  });

  const ready = new Promise((done, fail) => {
    socket.addEventListener("open", done, { once: true });
    socket.addEventListener("error", fail, { once: true });
  });

  return {
    ready,
    send(method, params = {}) {
      id += 1;
      socket.send(JSON.stringify({ id, method, params }));
      return new Promise((done, fail) => pending.set(id, { resolve: done, reject: fail }));
    }
  };
}

async function capture(client, { width, height, scale, mobile, output }) {
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: scale,
    mobile,
    screenWidth: width,
    screenHeight: height
  });
  await client.send("Page.navigate", { url: pageUrl });
  await sleep(3500); // fonts, images, and intro timeline
  const shot = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false
  });
  writeFileSync(output, Buffer.from(shot.data, "base64"));
  console.log(`saved ${output} (${width}x${height} @${scale}x)`);
}

try {
  const wsUrl = await waitForEndpoint();
  const client = createClient(wsUrl);
  await client.ready;
  await client.send("Page.enable");
  await client.send("Runtime.enable");

  await capture(client, {
    width: 1440, height: 900, scale: 1, mobile: false,
    output: resolve("assets/preview-desktop.png")
  });
  await capture(client, {
    width: 390, height: 844, scale: 2, mobile: true,
    output: resolve("assets/preview-mobile.png")
  });
} finally {
  browser.kill();
  await sleep(500);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ }
}
