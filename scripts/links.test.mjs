import assert from "node:assert/strict";
import { test } from "node:test";
import { headingAnchors, relativeLinks } from "./links.mjs";

test("relativeLinks keeps the file and the anchor, and skips URLs", () => {
  const links = relativeLinks("[a](x.md#one) [b](#two) [c](https://e.com/#x) [d](y.md) [e](/abs.md)");
  assert.deepEqual(links, [
    { file: "x.md", anchor: "one" },
    { file: "", anchor: "two" },
    { file: "y.md", anchor: "" },
  ]);
});

test("headingAnchors follows GitHub's rules", () => {
  const text = "# The `gate`, 1\n## Same\n## Same\n```\n# not a heading\n```\n### Link [here](x.md)\n";
  assert.deepEqual(headingAnchors(text), ["the-gate-1", "same", "same-1", "link-here"]);
});

test("a renamed heading is not among the anchors", () => {
  assert.equal(headingAnchors("## New name\n").includes("old-name"), false);
});
