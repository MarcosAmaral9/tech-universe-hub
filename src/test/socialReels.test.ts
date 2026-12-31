import { expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { selectReelBatch, writeOriginalSoundtrack, inspectReel, runMedia } from '../../scripts/lib-social-reels.mjs';
import sharp from 'sharp';
it('seleciona próximos 40 pendentes, todos os novos e nunca repete publicados ou revisões', () => {
  const posts = Array.from({ length: 60 }, (_, i) => ({ slug: `post-${i}` }));
  const rows = posts.slice(0, 58).map((p, i) => ({ ...p, status: i === 0 ? 'published' : i === 1 ? 'review' : 'pending', is_new: i === 57 ? 1 : 0 }));
  const batch = selectReelBatch(posts, rows);
  expect(batch.map(p => p.slug)).toEqual([...Array.from({length: 40}, (_, i) => `post-${i + 2}`), 'post-57', 'post-58', 'post-59']);
});
it('produz trilha original estéreo de oito segundos com áudio não silencioso e resultado determinístico', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'reel-audio-'));
  try {
    writeOriginalSoundtrack(path.join(dir, 'one.wav')); writeOriginalSoundtrack(path.join(dir, 'two.wav'));
    const audio = readFileSync(path.join(dir, 'one.wav'));
    expect(audio.equals(readFileSync(path.join(dir, 'two.wav')))).toBe(true);
    expect(audio.readUInt32LE(24)).toBe(48000);
    expect(audio.length).toBe(44 + 48000 * 8 * 4);
    expect(audio.subarray(44).some(v => v !== 0)).toBe(true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
it('valida MP4 real de oito segundos com H264, AAC e tamanho vertical', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'reel-video-'));
  try {
    const image = path.join(dir, 'cover.jpg'), audio = path.join(dir, 'audio.wav'), video = path.join(dir, 'video.mp4');
    await sharp({ create: { width: 1080, height: 1920, channels: 3, background: '#0D0D0D' } }).jpeg().toFile(image);
    writeOriginalSoundtrack(audio);
    runMedia('ffmpeg', ['-hide_banner','-loglevel','error','-y','-loop','1','-i',image,'-i',audio,'-t','8','-vf','scale=1080:1920:in_range=pc:out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-preset','ultrafast','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-movflags','+faststart',video]);
    expect(inspectReel(video)).toMatchObject({seconds:8,width:1080,height:1920,audioCodec:'aac'});
  } finally { rmSync(dir, { recursive: true, force: true }); }
}, 60000);

it('aumenta a amplitude em 40% sem saturar a trilha original', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'reel-gain-'));
  try {
    const oldFile=path.join(dir,'old.wav'), newFile=path.join(dir,'new.wav');
    writeOriginalSoundtrack(oldFile,1); writeOriginalSoundtrack(newFile);
    const old=readFileSync(oldFile), current=readFileSync(newFile);
    let oldEnergy=0, newEnergy=0, peak=0;
    for(let i=44;i<old.length;i+=4){const a=old.readInt16LE(i),b=current.readInt16LE(i);oldEnergy+=a*a;newEnergy+=b*b;peak=Math.max(peak,Math.abs(b));}
    expect(Math.sqrt(newEnergy/oldEnergy)).toBeCloseTo(1.4,3);
    expect(peak).toBeLessThan(32767);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
