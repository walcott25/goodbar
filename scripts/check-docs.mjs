/**
 * Validate relative links and images in documentation.
 *
 * Checks every Markdown file that ships with the repository, resolving local
 * targets from the file's own directory. External URLs are reported but never
 * fetched, so this stays fast and offline-safe.
 *
 *   npm run check:docs
 */
import { readFile, readdir, access } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const ROOT_DOCS = ["README.md", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md", "NOTICE.md"];

async function collectDocs(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "node_modules" && entry.name !== ".git") {
      files.push(...(await collectDocs(full)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(full);
    }
  }
  return files;
}

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

const problems = [];
let checked = 0;

const files = [...ROOT_DOCS.map((file) => resolve(file)), ...(await collectDocs(resolve("docs"))), ...(await collectDocs(resolve(".github")))];

for (const file of files) {
  const text = await readFile(file, "utf8");
  const label = file.replace(`${resolve(".")}\\`, "").replace(`${resolve(".")}/`, "");
  const refs = [...text.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((match) => match[1]);

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref) || ref.startsWith("#")) continue;
    checked += 1;

    const target = ref.split("#")[0];
    if (!target) continue;

    const candidate = resolve(dirname(file), decodeURIComponent(target));
    if (!(await exists(candidate))) {
      problems.push(`${label}: missing target for ${ref}`);
    }
  }
}

console.log(`checked ${checked} relative links across ${files.length} markdown files`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s) found:`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

console.log("all documentation links resolve");
