/**
 * Dependency-free link + anchor integrity check.
 *
 * Fails the process when:
 *   - an in-page `href="#id"` has no matching `id` in the document
 *   - a local `href`/`src` points at a file that does not exist on disk
 *
 * External URLs are reported but never fetched, so CI stays fast and offline-safe.
 *
 *   npm run check:links
 */
import { readFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const PAGES = ["index.html", "404.html"];
const problems = [];
const external = new Set();
let checkedLinks = 0;

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

for (const page of PAGES) {
  const html = await readFile(page, "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((match) => match[1]);

  for (const ref of refs) {
    // Skip template literals inside inline scripts (#i-${id}, #bar-${id}).
    if (ref.includes("${")) continue;
    checkedLinks += 1;

    if (/^(https?:)?\/\//.test(ref)) {
      external.add(ref.split("#")[0]);
      continue;
    }

    if (ref.startsWith("mailto:") || ref.startsWith("data:") || ref.startsWith("tel:")) {
      continue;
    }

    if (ref.startsWith("#")) {
      const id = ref.slice(1);
      if (id && !ids.has(id)) problems.push(`${page}: missing anchor target for ${ref}`);
      continue;
    }

    const [pathPart] = ref.split("#");
    if (!pathPart) continue;

    const filePath = resolve(dirname(resolve(page)), pathPart.replace(/^\//, ""));
    if (!(await exists(filePath))) problems.push(`${page}: broken local reference ${ref}`);
  }
}

console.log(`checked ${checkedLinks} references across ${PAGES.length} pages`);
console.log(`external origins referenced: ${[...new Set([...external].map((url) => {
  try { return new URL(url).origin; } catch { return null; }
}).filter(Boolean))].join(", ") || "none"}`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s) found:`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

console.log("no broken internal links or anchors");
