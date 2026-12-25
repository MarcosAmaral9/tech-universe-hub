import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { readSocialRegistry, loadSocialModules } from './lib-social-registry.mjs';

const root = process.cwd();
const out = path.resolve(process.env.STATIC_OUTPUT_DIR || 'dist');
const directory = path.join(out, 'assets/social');
const { chronologicalPosts, plannedSlot, socialCaption, socialAssetPath, socialArtworkSvg, ARTWORK_SIZES } = await loadSocialModules(root);
const posts = chronologicalPosts(readSocialRegistry(root));
fs.mkdirSync(directory, { recursive: true });
const limit = Number(process.env.SOCIAL_ARTWORK_LIMIT || posts.length);
if (!Number.isInteger(limit) || limit < 0) throw new Error('SOCIAL_ARTWORK_LIMIT inválido.');
for (const post of posts.slice(0, limit)) {
  const embedded = `data:image/jpeg;base64,${(await sharp(post.image).resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer()).toString('base64')}`;
  for (const platform of ['instagram', 'tiktok']) {
    const target = path.join(out, socialAssetPath(post.slug, platform).slice(1));
    await sharp(Buffer.from(socialArtworkSvg(post, platform, embedded))).jpeg({ quality: 90 }).toFile(target);
    const info = await sharp(target).metadata();
    const expected = ARTWORK_SIZES[platform];
    if (info.width !== expected.width || info.height !== expected.height || fs.statSync(target).size > 5 * 1024 * 1024) throw new Error(`Arte inválida: ${post.slug}`);
  }
}
const manifest = {
  version: 1, automationEnabled: false, timezone: 'America/Sao_Paulo', times: ['12:00', '19:00'], tiktokMode: 'manual',
  note: 'Planejamento relativo ao início da campanha. Nenhuma publicação foi realizada. Status reais ficarão no MySQL da Hostinger.',
  total: posts.length, days: Math.ceil(posts.length / 2),
  posts: posts.map((post, index) => ({ id: post.id, slug: post.slug, title: post.title, excerpt: post.excerpt, category: post.category, date: post.date,
    order: index + 1, slot: plannedSlot(index), url: `https://viciocode.com/post/${post.slug}`, caption: socialCaption(post),
    instagram: { status: 'awaiting_activation', artwork: socialAssetPath(post.slug, 'instagram') },
    tiktok: { status: 'manual', artwork: socialAssetPath(post.slug, 'tiktok') },
  })),
};
fs.writeFileSync(path.join(directory, 'queue.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Fila: ${posts.length} artigos, ${manifest.days} dias. Artes: ${Math.min(limit, posts.length) * 2}. Automação desativada; TikTok manual.`);