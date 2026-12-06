// Static checks for the skills, run by `npm test` and CI. Exits 1 and lists every problem found.
//
// - every directory under skills/ has a SKILL.md whose frontmatter parses, uses only fields
//   Claude Code reads, names the directory and has a description;
// - every relative link in a SKILL.md points to a file inside that skill, and its #anchor, if any, is a heading of that file;
// - the README's list of skills and the directories under skills/ are the same;
// - package.json, .claude-plugin/plugin.json and .claude-plugin/marketplace.json agree.
//
// Bump the version in package.json and .claude-plugin/plugin.json in every change to a skill:
// Mergeward stamps the version into each skill it installs and reports older ones as outdated.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { headingAnchors, relativeLinks } from "./links.mjs";

const root = resolve(import.meta.dirname, "..");
const SKILLS_DIR = join(root, "skills");

/** Frontmatter fields Claude Code reads; anything else is silently ignored there, so it is rejected. */
const KNOWN_FIELDS = ["name", "description", "when_to_use", "disable-model-invocation", "allowed-tools", "metadata"];

/** `key: value` lines, plus one level of indented lines under a key with no value; null when malformed. */
function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/.exec(text);
  if (!match) return null;
  const fields = {};
  let map = null;
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    const nested = /^[ \t]+([\w-]+):[ \t]*(.*)$/.exec(line);
    if (nested) {
      if (!map) return null;
      map[nested[1]] = unquote(nested[2]);
      continue;
    }
    const top = /^([\w-]+):[ \t]*(.*)$/.exec(line);
    if (!top || top[1] in fields) return null;
    if (top[2] === "") fields[top[1]] = map = {};
    else {
      map = null;
      fields[top[1]] = unquote(top[2]);
    }
  }
  return { fields, body: match[2] ?? "" };
}

function unquote(value) {
  const m = /^(["'])(.*)\1$/.exec(value);
  return m ? m[2] : value;
}

const json = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const problems = [];

const names = readdirSync(SKILLS_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
if (names.length === 0) problems.push("no skills under skills/");
for (const name of names) {
  const skillDir = join(SKILLS_DIR, name);
  const file = join(skillDir, "SKILL.md");
  if (!existsSync(file)) {
    problems.push(`${name}: SKILL.md is missing`);
    continue;
  }
  const parsed = parseFrontmatter(readFileSync(file, "utf8"));
  if (!parsed) {
    problems.push(`${name}: frontmatter does not parse`);
    continue;
  }
  for (const field of Object.keys(parsed.fields)) {
    if (!KNOWN_FIELDS.includes(field)) problems.push(`${name}: unknown frontmatter field ${field}`);
  }
  if (parsed.fields.name !== name) problems.push(`${name}: name is ${JSON.stringify(parsed.fields.name)}, not the directory name`);
  if (typeof parsed.fields.description !== "string" || parsed.fields.description === "") problems.push(`${name}: description is missing`);
  for (const { file: target, anchor } of relativeLinks(parsed.body)) {
    const path = target === "" ? file : resolve(skillDir, target);
    if (!path.startsWith(skillDir + sep) || !existsSync(path) || !statSync(path).isFile()) {
      problems.push(`${name}: links to ${target}, which does not exist in the skill`);
    } else if (anchor !== "" && path.endsWith(".md") && !headingAnchors(readFileSync(path, "utf8")).includes(anchor.toLowerCase())) {
      problems.push(`${name}: links to ${target}#${anchor}, but ${target === "" ? "SKILL.md" : target} has no such heading`);
    }
  }
}

const readme = readFileSync(join(root, "README.md"), "utf8");
const inReadme = [...readme.matchAll(/^- `([\w-]+)`:/gm)].map((m) => m[1]).sort();
for (const name of names) if (!inReadme.includes(name)) problems.push(`README.md: does not list the ${name} skill`);
for (const name of inReadme) if (!names.includes(name)) problems.push(`README.md: lists ${name}, which has no directory under skills/`);

const pkg = json("package.json");
const plugin = json(".claude-plugin/plugin.json");
const marketplace = json(".claude-plugin/marketplace.json");
if (plugin.name !== "mergeward") problems.push(`plugin.json: name is ${JSON.stringify(plugin.name)}, not "mergeward"`);
if (plugin.version !== pkg.version) problems.push(`plugin.json: version ${plugin.version} is not package.json's ${pkg.version}`);
if (pkg.dependencies) problems.push("package.json: the skills have no dependencies");
const listed = marketplace.plugins?.find((p) => p.name === plugin.name);
if (!listed) problems.push(`marketplace.json: does not list the ${plugin.name} plugin`);
else if (listed.source !== "./") problems.push(`marketplace.json: the ${plugin.name} plugin's source is not "./"`);

if (problems.length > 0) {
  console.error(problems.map((p) => `- ${p}`).join("\n"));
  process.exit(1);
}
console.log(`${names.length} skills OK, version ${pkg.version}`);
