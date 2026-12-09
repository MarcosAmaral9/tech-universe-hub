/**
 * Extrai o texto real de cada artigo (h2/h3/p/li) do arquivo TSX para o HTML
 * estático, para que robôs sem JavaScript (AdSense, redes sociais) leiam o conteúdo.
 * O React substitui esse conteúdo ao montar a página (createRoot).
 */
import fs from "fs";
import path from "path";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildRouteMap(root) {
  const app = fs.readFileSync(path.join(root, "src/App.tsx"), "utf8");
  const imports = {};
  for (const m of app.matchAll(/const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\("\.\/(pages\/[^"]+)"\)\)/g)) imports[m[1]] = m[2];
  for (const m of app.matchAll(/import\s+(\w+)\s+from\s+"\.\/(pages\/[^"]+)"/g)) imports[m[1]] = m[2];
  const map = {};
  for (const m of app.matchAll(/<Route path="\/post\/([^"]+)" element=\{(.*)\}\s*\/>/g)) {
    const comps = [...m[2].matchAll(/<(\w+)\s*\/>/g)].map((c) => c[1]).filter((c) => imports[c]);
    const f = comps.length && path.join(root, "src", imports[comps[comps.length - 1]] + ".tsx");
    if (f && fs.existsSync(f)) map[m[1]] = f;
  }
  return map;
}

function clean(inner) {
  return inner
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\{\s*["'`]([^"'`]*)["'`]\s*\}/g, "$1")
    .replace(/\{[^{}]*\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&[a-z]+;/g, (x) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"' }[x] || " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function extractArticleHtml(file, maxWords = 2500) {
  if (!file || !fs.existsSync(file)) return "";
  const src = fs.readFileSync(file, "utf8");
  const out = [];
  let words = 0;
  for (const m of src.matchAll(/<(h2|h3|p|li)(\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
    const text = clean(m[3]);
    if (text.length < (m[1] === "p" ? 40 : 3) || /[{}]|=>/.test(text)) continue;
    out.push(`<${m[1]}>${esc(text)}</${m[1]}>`);
    words += text.split(" ").length;
    if (words >= maxWords) break;
  }
  return out.join("");
}
