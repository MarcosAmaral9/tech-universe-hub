import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// Read literal metadata and image import identities, never infer a cover from its slug.
export function readSocialRegistry(root = process.cwd()) {
  const source = ts.createSourceFile('posts.ts', fs.readFileSync(path.join(root, 'src/data/posts.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
  const images = new Map();
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement) && statement.importClause?.name && statement.moduleSpecifier.text.startsWith('@/assets/')) {
      images.set(statement.importClause.name.text, path.join(root, 'src/assets', statement.moduleSpecifier.text.slice('@/assets/'.length)));
    }
  }
  const declaration = source.statements.filter(ts.isVariableStatement).flatMap(s => [...s.declarationList.declarations]).find(d => d.name.getText(source) === 'blogPosts');
  if (!declaration || !ts.isArrayLiteralExpression(declaration.initializer)) throw new Error('Registro de artigos não encontrado.');
  return declaration.initializer.elements.map(element => {
    if (!ts.isObjectLiteralExpression(element)) throw new Error('Registro não literal.');
    const post = {};
    for (const property of element.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const name = property.name.getText(source).replace(/['"]/g, '');
      if (['id', 'slug', 'title', 'excerpt', 'category', 'date'].includes(name)) {
        if (!ts.isStringLiteral(property.initializer)) throw new Error(`Campo não literal: ${name}`);
        post[name] = property.initializer.text;
      }
      if (name === 'image') post.image = images.get(property.initializer.getText(source));
    }
    if (!post.image || !fs.existsSync(post.image) || !post.id || !post.slug || !post.title || !post.excerpt || !post.category || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)) throw new Error(`Artigo incompleto: ${post.slug || '?'}`);
    return post;
  });
}

// The browser and the release generator use the very same pure functions.
export async function loadSocialModules(root = process.cwd()) {
  const compile = (file) => ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  const queueUrl = `data:text/javascript;base64,${Buffer.from(compile('src/lib/socialQueue.ts')).toString('base64')}`;
  const artworkUrl = `data:text/javascript;base64,${Buffer.from(compile('src/lib/socialArtwork.ts').replace('"./socialQueue"', JSON.stringify(queueUrl))).toString('base64')}`;
  return { ...await import(queueUrl), ...await import(artworkUrl) };
}