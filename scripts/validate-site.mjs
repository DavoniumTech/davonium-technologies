import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = resolve(root, "index.html");
const html = readFileSync(htmlPath, "utf8");
const errors = [];
const required = [
  "assets/css/signature-experience.css",
  "assets/js/signature-experience.js",
];
for (const file of required) {
  if (!existsSync(resolve(root, file))) errors.push(`Missing required asset: ${file}`);
}
for (const id of ["dvnm-world-title", "dvnm-capabilities-title", "dvnm-principles", "dvnm-final-cta"]) {
  if (!html.includes(id)) errors.push(`Missing homepage section marker: ${id}`);
}
if (!html.includes('href="assets/css/signature-experience.css?v=2"')) errors.push("Homepage is not loading the current signature stylesheet version.");
if (!html.includes('src="/assets/js/signature-experience.js?v=2"')) errors.push("Homepage is not loading the current signature interaction script version.");
if (!html.includes("<main id=\"main\">") || !html.includes("</main>")) errors.push("Homepage main landmark is missing or unclosed.");

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  const value = match[1].trim();
  if (!value || value === "#" || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(value)) continue;
  if (value.startsWith("#")) {
    const id = value.slice(1);
    if (id && !ids.has(id)) errors.push(`Broken homepage anchor: #${id}`);
    continue;
  }
  const path = decodeURIComponent(value.split(/[?#]/, 1)[0]);
  if (!path) continue;
  const local = resolve(root, path.replace(/^\//, ""));
  if (!local.startsWith(root)) {
    errors.push(`Unsafe local reference: ${value}`);
  } else if (!existsSync(local)) {
    errors.push(`Missing local homepage resource: ${value}`);
  }
}

const css = readFileSync(resolve(root, "assets/css/signature-experience.css"), "utf8");
const strippedCss = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
let depth = 0;
for (const char of strippedCss) {
  if (char === "{") depth++;
  if (char === "}") depth--;
  if (depth < 0) break;
}
if (depth !== 0) errors.push("Signature stylesheet has unbalanced CSS braces.");

if (errors.length) {
  console.error("Davonium homepage validation failed:");
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}
console.log("Davonium homepage validation passed: required sections, local assets, anchors and CSS structure are present.");
