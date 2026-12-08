// Builds the installable app in docs/ from the single source page app/qawam.html.
// Usage: node scripts/build-pwa.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "app/qawam.html"), "utf8");
const out = join(root, "docs");
mkdirSync(out, { recursive: true });

const head = `<!doctype html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0E1626" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E1626" media="(prefers-color-scheme: dark)">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="قوام">
<style>:root{color-scheme:dark;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px/1.5 system-ui,sans-serif;background:#0E1626}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
`;
const tail = `
<script>
window.QAWAM_VERSION = "__APPVER__";
if ("serviceWorker" in navigator) addEventListener("load", () => {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
});
// Tell the user when a newer version is online, so a stale copy never lingers.
function qawamCheck() {
  fetch("version.json", { cache: "no-store" }).then(r => r.json()).then(j => {
    if (!j || !j.v || j.v === window.QAWAM_VERSION || document.getElementById("qUpd")) return;
    const b = document.createElement("button"); b.id = "qUpd";
    b.textContent = "فيه تحديث جديد لقوام · اضغط عشان تحدّث";
    b.style.cssText = "position:fixed;z-index:99;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));max-width:600px;margin:0 auto;padding:12px 14px;border-radius:14px;border:1px solid #8299BA;background:#22314A;color:#E9E2D6;font:600 14px 'IBM Plex Sans Arabic',system-ui,sans-serif";
    b.onclick = () => { b.textContent = "نحدّث…"; (navigator.serviceWorker ? navigator.serviceWorker.getRegistration().then(r => r && r.update()) : Promise.resolve()).catch(() => {}).then(() => location.reload()); };
    document.body.appendChild(b);
  }).catch(() => {});
}
addEventListener("load", () => setTimeout(qawamCheck, 1500));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") qawamCheck(); });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
</script>
</body>
</html>
`;
const appVer = createHash("sha256").update(src).digest("hex").slice(0, 10);
const html = head + src + tail.replace("__APPVER__", appVer);
writeFileSync(join(out, "index.html"), html);
writeFileSync(join(out, "version.json"), JSON.stringify({ v: appVer }) + "\n");

const version = createHash("sha256").update(html).digest("hex").slice(0, 10);
const sw = readFileSync(join(root, "scripts/sw.template.js"), "utf8").replace("__VERSION__", version);
writeFileSync(join(out, "sw.js"), sw);
console.log("docs/ built, cache version", version);
