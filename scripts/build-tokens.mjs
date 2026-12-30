// Turns design-system/design-tokens.json into CSS variables and a TypeScript file.
// npm run tokens          writes the files
// npm run tokens -- --check  fails if they are out of date (used by npm run check)
import { readFileSync, writeFileSync } from "node:fs";

const t = JSON.parse(readFileSync("design-system/design-tokens.json", "utf8"));
const NOTE = "Generated from design-system/design-tokens.json. Do not edit. Run: npm run tokens";
const lines = (obj, fn) => Object.entries(obj).map(([k, v]) => `  ${fn(k, v)}`).join("\n");
const rem = (px) => `${px / 16}rem`;
const role = (v) => v.replace(/^\{(.+)\}$/, "var(--brand-$1)");
const hex = (v) => v.replace(/^\{(.+)\}$/, (_, name) => t.color.brand[name]);

const css = `/* ${NOTE} */
:root {
${lines(t.color.brand, (k, v) => `--brand-${k}: ${v};`)}

${lines(t.color.role, (k, v) => `--${k}: ${role(v)};`)}

${lines(t.color.gradient, (k, v) => `--gradient-${k}: ${v};`)}

${lines(t.duration, (k, v) => `--motion-${k}: ${v}ms;`)}
${lines(t.launch, (k, v) => `--launch-${k}: ${v}ms;`)}
${lines(t.layout, (k, v) => `--${k}: ${v}px;`)}
}

/* Colour utilities point at the role variables, so a theme only has to change those. */
@theme inline {
${lines(t.color.role, (k) => `--color-${k}: var(--${k});`)}
}

@theme static {
  --text-*: initial;
${lines(t.text, (k, v) => `--text-${k}: ${rem(v.size)};\n  --text-${k}--line-height: ${rem(v.line)};`)}
  --radius-*: initial;
${lines(t.radius, (k, v) => `--radius-${k}: ${v}px;`)}
  --shadow-*: initial;
${lines(t.shadow, (k, v) => `--shadow-${k}: ${v};`)}
  --ease-*: initial;
${lines(t.ease, (k, v) => `--ease-${k}: ${v};`)}
  --breakpoint-*: initial;
${lines(t.breakpoint, (k, v) => `--breakpoint-${k}: ${rem(v)};`)}
}

${Object.keys(t.duration).map((k) => `@utility duration-${k} {\n  --tw-duration: var(--motion-${k});\n  transition-duration: var(--motion-${k});\n}`).join("\n")}
`;

const ts = `// ${NOTE}

/** For animations started from JavaScript, where CSS variables can't be used. */
export const DURATION = ${JSON.stringify(t.duration, null, 2)} as const;

/** Homie Pulse, the launch animation, in milliseconds. */
export const LAUNCH = ${JSON.stringify(t.launch, null, 2)} as const;

export const EASE = ${JSON.stringify(t.ease, null, 2)} as const;

/** For places that need a raw colour, such as the manifest and the browser theme colour. */
export const COLOR = ${JSON.stringify(Object.fromEntries(["canvas", "primary", "ink"].map((k) => [k, hex(t.color.role[k])])), null, 2)} as const;
`;

const files = { "src/app/tokens.css": css, "src/lib/tokens.ts": ts };
if (process.argv.includes("--check")) {
  const norm = (s) => s.replace(/\r\n/g, "\n");
  const read = (f) => { try { return norm(readFileSync(f, "utf8")); } catch { return ""; } };
  const stale = Object.keys(files).filter((f) => read(f) !== norm(files[f]));
  if (stale.length) {
    console.error(`Out of date: ${stale.join(", ")}. Run: npm run tokens`);
    process.exit(1);
  }
  console.log("Tokens are up to date.");
} else {
  for (const [f, body] of Object.entries(files)) writeFileSync(f, body);
  console.log(`Wrote ${Object.keys(files).join(" and ")}`);
}
