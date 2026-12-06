// Markdown link helpers for check.mjs: which file and anchor each relative link names, and the anchors a file offers.

/** Relative links of a Markdown body: the file part and the `#anchor` part (empty when none). URLs and absolute paths are skipped. */
export function relativeLinks(body) {
  const out = [];
  for (const m of body.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const [file = "", anchor = ""] = m[1].split("#");
    if (/^[a-z][a-z0-9+.-]*:/i.test(file) || file.startsWith("/")) continue;
    if (file === "" && anchor === "") continue;
    out.push({ file, anchor });
  }
  return out;
}

/** The anchor GitHub gives a heading: lower case, punctuation dropped, spaces to hyphens, `-1`, `-2` for repeats. */
export function headingAnchors(text) {
  const seen = new Map();
  const anchors = [];
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!m) continue;
    const base = m[1]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s/g, "-");
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.push(n === 0 ? base : `${base}-${n}`);
  }
  return anchors;
}
