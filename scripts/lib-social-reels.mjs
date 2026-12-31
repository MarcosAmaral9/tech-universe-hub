import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
export const REEL_SECONDS = 8;
export const REEL_AUDIO_VERSION = "viciocode-original-v2";
export const REEL_GAIN = 1.4;
export const REEL_BATCH_SIZE = 40;
export const UNITY_TEST_SLUG = "ac-unity-jogo-frente-tempo-paris";
export const reelPath = slug => `/assets/social/reels/${slug}.mp4`;
export function selectReelBatch(posts, rows, limit = REEL_BATCH_SIZE) {
  const states = new Map(rows.map(row => [row.slug, row]));
  const pending = posts.filter(post => !states.has(post.slug) || !['published', 'review', 'publishing'].includes(states.get(post.slug).status));
  const newcomers = pending.filter(post => !states.has(post.slug) || Number(states.get(post.slug).is_new));
  const archive = pending.filter(post => states.has(post.slug) && !Number(states.get(post.slug).is_new)).slice(0, limit);
  return [...new Map([...archive, ...newcomers].map(post => [post.slug, post])).values()];
}
// Original procedural instrumental: no downloaded samples, existing songs or generative service.
export function writeOriginalSoundtrack(file, gain = REEL_GAIN) {
  const rate = 48000, samples = rate * REEL_SECONDS;
  const wav = Buffer.alloc(44 + samples * 4);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(samples * 4, 40);
  const chords = [[130.81, 155.56, 196], [103.83, 130.81, 155.56], [155.56, 196, 233.08], [116.54, 146.83, 174.61]];
  for (let i = 0; i < samples; i++) {
    const t = i / rate, chord = chords[Math.min(3, Math.floor(t / 2))];
    const beat = t % 0.5, noteTime = t % 0.25;
    const pad = chord.reduce((v, f) => v + Math.sin(2 * Math.PI * f * t), 0) / 3;
    const arp = Math.sin(2 * Math.PI * chord[Math.floor(t * 4) % 3] * 2 * t) * Math.exp(-noteTime * 14);
    const kick = Math.sin(2 * Math.PI * (45 * beat + 5 * (1 - Math.exp(-beat * 35)))) * Math.exp(-beat * 25);
    const fade = Math.min(1, t / 0.3, (REEL_SECONDS - t) / 0.5);
    const value = Math.round((pad * 0.15 + arp * 0.11 + kick * 0.2) * fade * gain * 32767);
    if (Math.abs(value) > 32767) throw new Error("Volume causaria distorção; reduza o ganho.");
    wav.writeInt16LE(value, 44 + i * 4); wav.writeInt16LE(value, 46 + i * 4);
  }
  fs.writeFileSync(file, wav);
}
export function runMedia(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  if (result.error || result.status !== 0) throw new Error(`${command}: ${result.error?.message || result.stderr}`);
  return result.stdout;
}
export function inspectReel(file) {
  const data = JSON.parse(runMedia('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]));
  const video = data.streams.find(s => s.codec_type === 'video'), audio = data.streams.find(s => s.codec_type === 'audio');
  if (video?.codec_name !== 'h264' || video.width !== 1080 || video.height !== 1920 || video.pix_fmt !== 'yuv420p' || audio?.codec_name !== 'aac' || Number(audio.sample_rate) !== 48000 || Math.abs(Number(data.format.duration) - REEL_SECONDS) > 0.1 || fs.statSync(file).size > 64 * 1024 * 1024) throw new Error(`Reel inválido: ${file}`);
  return { width: 1080, height: 1920, seconds: REEL_SECONDS, videoCodec: 'h264', audioCodec: 'aac', audio: REEL_AUDIO_VERSION, gain: REEL_GAIN };
}
