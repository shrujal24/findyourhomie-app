// Finds design values that bypass the Homie UI tokens. Run with: npm run check:design
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const tokens = JSON.parse(readFileSync("design-system/design-tokens.json", "utf8"));
const steps = new Set(["0", "px", "auto", "full", ...tokens.spacing.map((px) => String(px / 4))]);
const names = (group) => new Set(Object.keys(tokens[group]));
const radii = new Set([...names("radius"), "full", "none"]);

// Illustrations and icons are drawings, and mock data describes them, so raw colours are fine there.
const SKIP_COLOUR = /components[\\/]brand|mock-data|styleguide|tokens\.ts/;
const START = String.raw`(?<=["'\x60\s:])`;
const RULES = [
  {
    re: new RegExp(`${START}-?(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y)-(\\[[^\\]]+\\]|[\\w.]+)(?=["'\\x60\\s])`, "g"),
    ok: (v) => steps.has(v) || /^\[(calc|max|min|env|var)\(/.test(v),
    why: `spacing must be one of ${tokens.spacing.join(", ")} px`,
  },
  { re: new RegExp(`${START}text-(\\[\\d[^\\]]*\\]|xs|sm|base|lg|[2-9]?xl)(?=["'\\x60\\s])`, "g"), ok: () => false, why: `use text-${[...names("text")].join(", text-")}` },
  { re: new RegExp(`${START}rounded(?:-(?:t|b|l|r|tl|tr|bl|br))?-(\\[[^\\]]+\\]|\\w+)(?=["'\\x60\\s])`, "g"), ok: (v) => radii.has(v), why: `use rounded-${[...radii].join(", rounded-")}` },
  { re: new RegExp(`${START}(?:drop-)?shadow-(\\[[^\\]]+\\])`, "g"), ok: () => false, why: `use shadow-${[...names("shadow")].join(", shadow-")}` },
  { re: new RegExp(`${START}duration-(\\[[^\\]]+\\]|\\d+)`, "g"), ok: () => false, why: `use duration-${[...names("duration")].join(", duration-")}` },
  { re: new RegExp(`${START}(?:max-|min-)?(?:max|min)-(\\[\\d+px\\]):`, "g"), ok: () => false, why: "use a named breakpoint such as xs: or max-xs:" },
  { re: /(#[0-9a-fA-F]{6})\b/g, ok: (_, file) => SKIP_COLOUR.test(file), why: "use a colour role" },
  { re: /(cubic-bezier\([^)]*\))/g, ok: (_, file) => file.endsWith("tokens.ts"), why: "import EASE from @/lib/tokens" },
];

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));

let count = 0;
for (const file of walk("src")) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    // An intentional exception carries a "design-ok: reason" comment on the same line.
    if (line.includes("design-ok:")) return;
    for (const { re, ok, why } of RULES)
      for (const m of line.matchAll(re))
        if (!ok(m[1], file)) {
          count++;
          console.log(`${file}:${i + 1}  ${m[0].trim()}  ->  ${why}`);
        }
  });
}
console.log(count ? `\n${count} value(s) bypass the design system.` : "Every design value comes from the tokens.");
process.exit(count ? 1 : 0);
