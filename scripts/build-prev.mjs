// Builds a frozen earlier version of the app at docs/prev/ so it can be opened on the same data.
// Usage: git show <commit>:app/qawam.html > /tmp/old.html && node scripts/build-prev.mjs /tmp/old.html "<label>"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [srcPath, label = "نسخة سابقة"] = process.argv.slice(2);
if (!srcPath) { console.error("usage: node scripts/build-prev.mjs <old-qawam.html> [label]"); process.exit(1); }
let src = readFileSync(srcPath, "utf8");
// assets live one folder up
src = src.replace(/"img\/" \+/g, '"../img/" +');
const banner = `<div style="position:sticky;top:0;z-index:50;background:#F29A38;color:#0E1626;font:600 13px system-ui,sans-serif;padding:8px 14px;text-align:center;direction:rtl">
${label} · نفس بياناتك · <a href="../" style="color:#0E1626;text-decoration:underline">ارجع للنسخة الحالية</a></div>`;
const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0E1626">
<meta name="robots" content="noindex">
<link rel="icon" href="../icons/icon-192.png" type="image/png">
<style>:root{color-scheme:dark;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#0E1626}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
${banner}
${src}
</body>
</html>
`;
const out = join(root, "docs/prev");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
console.log("docs/prev built from", srcPath);
