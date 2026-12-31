import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { selectReelBatch, reelPath, writeOriginalSoundtrack, runMedia, inspectReel, REEL_AUDIO_VERSION, REEL_GAIN, UNITY_TEST_SLUG } from './lib-social-reels.mjs';
const out = path.resolve(process.env.STATIC_OUTPUT_DIR || 'dist');
const queueFile = path.join(out, 'assets/social/queue.json');
const manifest = JSON.parse(fs.readFileSync(queueFile, 'utf8'));
let rows;
const localPreview = process.env.SOCIAL_LOCAL_PREVIEW === "1";
if (localPreview) rows = [];
else if (process.env.SOCIAL_BATCH_FILE) rows = JSON.parse(fs.readFileSync(process.env.SOCIAL_BATCH_FILE, 'utf8')).posts;
else {
  const secret = process.env.HOSTINGER_CRON_SECRET;
  if (!secret) throw new Error('Defina HOSTINGER_CRON_SECRET para consultar os próximos artigos reais. Não presumimos estados de publicação.');
  const response = await fetch('https://viciocode.com/api.php?action=social_batch', { method: 'POST', headers: { 'X-Cron-Secret': secret }, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Consulta protegida do lote: HTTP ${response.status}. Envie o novo api.php antes de gerar Reels.`);
  rows = (await response.json()).posts;
}
if (!localPreview && (!Array.isArray(rows) || rows.length === 0 || rows.some(row => typeof row.slug !== 'string' || !['pending', 'processing', 'published', 'publishing', 'review'].includes(row.status)))) throw new Error('Estados do lote inválidos.');
// Local preview is the explicit requested range, never a claim about live delivery states.
const archive = localPreview ? manifest.posts.slice(2, 42) : selectReelBatch(manifest.posts, rows);
const unity = manifest.posts.find(post => post.slug === UNITY_TEST_SLUG);
if (!unity) throw new Error("Artigo AC Unity ausente do registro.");
const selected = [...new Map([unity, ...archive].map(post => [post.slug, post])).values()];
const directory = path.join(out, 'assets/social/reels');
fs.mkdirSync(directory, { recursive: true });
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'social-reels-'));
try {
  const sound = path.join(temp, 'viciocode-original.wav');
  writeOriginalSoundtrack(sound);
  fs.copyFileSync(sound, path.join(directory, 'viciocode-original.wav'));
  fs.writeFileSync(path.join(directory, 'trilha-origem.txt'), 'Viciocode original v2, ganho 1.4 (+40%): instrumental sintetizado pelo código scripts/lib-social-reels.mjs. Sem samples, gravações, músicas de terceiros ou serviço de geração. Não depende do catálogo da Meta. A ausência de reivindicações automáticas nas plataformas não pode ser garantida.\n');
  for (const post of selected) {
    const cover = path.join(out, post.tiktok.artwork.slice(1));
    const info = await sharp(cover).metadata();
    if (info.width !== 1080 || info.height !== 1920) throw new Error(`Capa vertical inválida: ${post.slug}`);
    const target = path.join(out, reelPath(post.slug).slice(1));
    // Fixed text and safe margins: gentle fades, no crop/zoom of the article title.
    runMedia('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-threads', '2', '-loop', '1', '-framerate', '30', '-i', cover, '-i', sound, '-t', '8', '-vf', 'scale=1080:1920:in_range=pc:out_range=tv,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.25,fade=t=out:st=7.7:d=0.3', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-threads', '2', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', target]);
    const metadata = inspectReel(target);
    fs.writeFileSync(target + '.json', JSON.stringify({ ...metadata, slug: post.slug, bytes: fs.statSync(target).size, sha256: crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex') }));
    post.instagram.reel = reelPath(post.slug); post.tiktok.reel = reelPath(post.slug);
  }
  fs.writeFileSync(path.join(directory, 'batch.json'), JSON.stringify({ version: 2, localPreview, slugs: selected.map(p => p.slug), seconds: 8, audio: REEL_AUDIO_VERSION, gain: REEL_GAIN }, null, 2));
  fs.writeFileSync(queueFile, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Reels validados: ${selected.length}. Próximos 40 do acervo + novidades e AC Unity para teste; volume +40%. MP4 1080×1920, oito segundos, trilha original embutida.`);
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
