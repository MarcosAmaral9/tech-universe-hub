/** Static, escaped editorial text from the same TSX source used by React. */
import fs from "fs";
import path from "path";
import ts from "typescript";

export const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const parse = (file) => ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

export function buildRouteMap(root) {
  const app = fs.readFileSync(path.join(root, "src/App.tsx"), "utf8");
  const imports = {};
  for (const m of app.matchAll(/const\s+(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\("\.\/(pages\/[^"]+)"\)\)/g)) imports[m[1]] = m[2];
  for (const m of app.matchAll(/import\s+(\w+)\s+from\s+"\.\/(pages\/[^"]+)"/g)) imports[m[1]] = m[2];
  const map = {};
  for (const m of app.matchAll(/<Route path="([^"]+)" element=\{(.*)\}\s*\/>/g)) {
    const comps = [...m[2].matchAll(/<(\w+)\s*\/>/g)].map((c) => c[1]).filter((c) => imports[c]);
    const f = comps.length && path.join(root, "src", imports[comps[comps.length - 1]] + ".tsx");
    if (f && fs.existsSync(f)) map[m[1]] = f;
  }
  return map;
}

export function readStaticPosts(root) {
  const posts = [];
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const values = {};
      for (const prop of node.properties) {
        if (ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.initializer)) values[prop.name.getText()] = prop.initializer.text;
      }
      if (values.slug && values.title && values.excerpt) posts.push(values);
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(path.join(root, "src/data/posts.ts")));
  return posts;
}

function inline(node) {
  if (ts.isJsxText(node)) return node.text.replace(/\s+/g, " ");
  if (ts.isJsxExpression(node)) {
    const expr = node.expression;
    if (expr && ts.isStringLiteralLike(expr)) return expr.text;
    if (expr && ts.isNumericLiteral(expr)) return expr.text;
    return ""; // Never publish JS identifiers, code or guessed dynamic values.
  }
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return node.children.map(inline).join("");
  return "";
}

export function extractArticleHtml(file) {
  if (!file || !fs.existsSync(file)) return "";
  const out = [];
  const tags = new Set(["h2", "h3", "p", "ul", "ol", "li", "blockquote", "table", "thead", "tbody", "tr", "td", "th"]);
  const visit = (node) => {
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText();
      if (tags.has(tag)) {
        if (["ul", "ol", "table", "thead", "tbody", "tr"].includes(tag)) {
          out.push(`<${tag}>`);
          node.children.forEach(visit);
          out.push(`</${tag}>`);
        } else {
          const text = node.children.map(inline).join("").trim();
          if (text) out.push(`<${tag}>${escapeHtml(text)}</${tag}>`);
        }
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(file));
  return out.join("");
}

export function staticShell(content) {
  return `<header><a href="/">VICIO&lt;CODE&gt;</a><nav aria-label="Categorias"><a href="/ia">Inteligência Artificial</a> · <a href="/financas">Finanças</a> · <a href="/geek">Geek</a> · <a href="/otaku">Otaku</a> · <a href="/arquivo">Todos os artigos</a></nav></header><main>${content}</main><footer><a href="/sobre">Sobre</a> · <a href="/contato">Contato</a> · <a href="/privacidade">Privacidade</a> · <a href="/politica-conteudo">Política de conteúdo</a> · <a href="/publicidade">Publicidade</a></footer>`;
}
export function postListing(posts) {
  return posts.map(p => `<section><h2><a href="/post/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.excerpt)}</p></section>`).join("");
}
