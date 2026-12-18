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

/** Read the same literal catalog used by the portal; never execute application code. */
export function readStarWarsCatalog(root) {
  const source = parse(path.join(root, "src/data/starWarsCatalog.ts"));
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (declaration.name.getText() === "starWarsCatalog") {
        const catalog = literal(declaration.initializer);
        if (!Array.isArray(catalog)) throw new Error("Catálogo Star Wars não contém dados literais");
        return catalog;
      }
    }
  }
  throw new Error("Catálogo Star Wars não encontrado");
}

const starWarsDate = value => {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  if (!month) return String(year);
  const months = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  if (!day) return `${months[month - 1]} de ${year}`;
  return `${day} de ${months[month - 1]} de ${year}`;
};

export function starWarsCatalogHtml(items) {
  const groups = [
    ["film", "Filmes"],
    ["live-action", "Séries live-action"],
    ["animation", "Animações e especiais"],
  ];
  return groups.map(([format, label]) => {
    const entries = items.filter(item => item.format === format);
    const content = entries.map(item => {
      const title = item.titlePt ? `${item.titlePt} (${item.title})` : item.title;
      const details = [
        `Estreia: ${starWarsDate(item.releaseDate)}`,
        item.endDate && `Encerramento: ${starWarsDate(item.endDate)}`,
        item.duration && `Duração: ${item.duration}`,
        item.quantity && `Formato e quantidade: ${item.quantity}`,
        item.director && `Direção: ${item.director}`,
        item.creator && `Criação e créditos: ${item.creator}`,
        item.studio && `Produção: ${item.studio}`,
        item.platform && `Plataforma ou estreia original: ${item.platform}`,
        `Situação: ${item.statusLabel}`,
        item.note && `Observação editorial: ${item.note}`,
      ].filter(Boolean).map(value => escapeHtml(value)).join("</p><p>");
      return `<section><h3>${escapeHtml(title)}</h3><p>${details}</p><p><a href="${escapeHtml(item.officialUrl)}">Fonte oficial do título</a></p></section>`;
    }).join("");
    return `<section><h2>${label}</h2>${content}</section>`;
  }).join("");
}

// Evaluate only literal editorial data; never execute application code during export.
function literal(node, bindings = {}) {
  if (!node) return undefined;
  if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) return bindings[node.text];
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node)) return literal(node.expression, bindings);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(n => literal(n, bindings));
  if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.filter(ts.isPropertyAssignment).map(p => [p.name.getText(), literal(p.initializer, bindings)]));
  if (ts.isPropertyAccessExpression(node)) return literal(node.expression, bindings)?.[node.name.text];
  if (ts.isElementAccessExpression(node)) return literal(node.expression, bindings)?.[literal(node.argumentExpression, bindings)];
  return undefined;
}
function mapChildren(expr, bindings, visit) {
  if (!expr || !ts.isCallExpression(expr) || !ts.isPropertyAccessExpression(expr.expression) || expr.expression.name.text !== "map") return;
  const data = literal(expr.expression.expression, bindings), callback = expr.arguments[0];
  if (!Array.isArray(data) || !callback || !ts.isArrowFunction(callback)) return;
  const name = callback.parameters[0]?.name;
  for (const item of data) {
    const next = { ...bindings };
    if (name && ts.isIdentifier(name)) next[name.text] = item;
    if (name && ts.isArrayBindingPattern(name)) name.elements.forEach((n, i) => { if (ts.isBindingElement(n)) next[n.name.getText()] = item?.[i]; });
    visit(callback.body, next);
  }
}

function inline(node, bindings = {}) {
  if (ts.isJsxText(node)) return escapeHtml(node.text.replace(/\s+/g, " "));
  if (ts.isJsxExpression(node)) {
    const value = literal(node.expression, bindings);
    return typeof value === "string" || typeof value === "number" ? escapeHtml(value) : ""; // Never publish JS identifiers, code or guessed dynamic values.
  }
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
    const text = node.children.map(n => inline(n, bindings)).join("");
    if (ts.isJsxFragment(node)) return text;
    const tag = node.openingElement.tagName.getText();
    if (["strong", "em", "code"].includes(tag)) return `<${tag}>${text}</${tag}>`;
    if (["a", "Link"].includes(tag)) {
      const attr = node.openingElement.attributes.properties.find(p => ts.isJsxAttribute(p) && ["href", "to"].includes(p.name.getText()));
      const href = attr?.initializer && ts.isStringLiteral(attr.initializer) ? attr.initializer.text : null;
      if (href && /^(https?:\/\/|\/(?!\/))/.test(href)) return `<a href="${escapeHtml(href)}">${text}</a>`;
    }
    return text;
  }
  return "";
}

export function extractArticleHtml(file, selectedName = null, seen = new Set()) {
  const key = `${file}:${selectedName}`;
  if (seen.has(key)) return "";
  seen.add(key);
  if (!file || !fs.existsSync(file)) return "";
  const out = [];
  const tags = new Set(["h2", "h3", "p", "ul", "ol", "li", "blockquote", "table", "thead", "tbody", "tr", "td", "th"]);
  const source = parse(file);
  const constants = {};
  const collect = node => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const value = literal(node.initializer, constants);
      if (value !== undefined) constants[node.name.text] = value;
    }
    ts.forEachChild(node, collect);
  };
  collect(source);
  const components = {};
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) continue;
    const module = node.moduleSpecifier.text;
    if (!["@/components/gta/GtaViLaunchUpdate", "@/components/solo/SoloLevelingUpdate2026"].includes(module)) continue;
    const root = path.resolve(file).split(`${path.sep}src${path.sep}`)[0];
    const importedFile = path.join(root, "src", module.slice(2) + ".tsx");
    if (node.importClause?.name) components[node.importClause.name.text] = [importedFile, "default"];
    const bindings = node.importClause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) for (const e of bindings.elements) components[e.name.text] = [importedFile, e.propertyName?.text ?? e.name.text];
  }
  const visit = (node, bindings = constants) => {
    if (ts.isJsxSelfClosingElement(node)) {
      const component = components[node.tagName.getText()];
      if (component) out.push(extractArticleHtml(component[0], component[1], seen));
      return;
    }
    if (ts.isJsxExpression(node)) {
      mapChildren(node.expression, bindings, visit);
      return;
    }
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText();
      if (tags.has(tag)) {
        if (["ul", "ol", "table", "thead", "tbody", "tr"].includes(tag)) {
          out.push(`<${tag}>`);
          node.children.forEach(n => visit(n, bindings));
          out.push(`</${tag}>`);
        } else {
          const text = node.children.map(n => inline(n, bindings)).join("").trim();
          if (text) out.push(`<${tag}>${text}</${tag}>`);
        }
        return;
      }
    }
    ts.forEachChild(node, n => visit(n, bindings));
  };
  if (selectedName) {
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && (node.name?.text === selectedName || (selectedName === "default" && node.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword)))) visit(node);
      if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) if (d.name.getText() === selectedName) visit(d.initializer);
    }
  } else visit(source);
  const refs = [];
  const sources = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const values = {};
      for (const prop of node.properties) {
        if (ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.initializer)) values[prop.name.getText()] = prop.initializer.text;
      }
      if (values.url && values.title && /^https?:\/\//.test(values.url)) refs.push(`<li><a href="${escapeHtml(values.url)}">${escapeHtml(values.title)}</a></li>`);
    }
    ts.forEachChild(node, sources);
  };
  sources(source);
  if (refs.length) out.push(`<section><h2>Fontes e referências</h2><ul>${refs.join("")}</ul></section>`);
  return out.join("");
}

export function staticShell(content) {
  return `<header><a href="/">VICIO&lt;CODE&gt;</a><nav aria-label="Categorias"><a href="/ia">Inteligência Artificial</a> · <a href="/financas">Finanças</a> · <a href="/geek">Geek</a> · <a href="/otaku">Otaku</a> · <a href="/arquivo">Todos os artigos</a></nav></header><main>${content}</main><footer><a href="/sobre">Sobre</a> · <a href="/contato">Contato</a> · <a href="/privacidade">Privacidade</a> · <a href="/politica-conteudo">Política de conteúdo</a> · <a href="/publicidade">Publicidade</a></footer>`;
}
export function postListing(posts) {
  return posts.map(p => `<section><h2><a href="/post/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.excerpt)}</p></section>`).join("");
}
