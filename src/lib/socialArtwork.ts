import type { BlogPost } from "@/types/blog";
import { categoryLabel } from "./socialQueue";

export const ARTWORK_SIZES = { instagram: { width: 1080, height: 1350 }, tiktok: { width: 1080, height: 1920 } } as const;
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]!));

function wrapTitle(text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && `${line} ${word}`.length > width) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/** Only embedded image data is allowed: exported SVGs never fetch third-party resources. */
export function socialArtworkSvg(post: Pick<BlogPost, "title" | "category">, platform: keyof typeof ARTWORK_SIZES, imageData: string) {
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imageData)) throw new Error("Capa inválida para a arte.");
  const { width, height } = ARTWORK_SIZES[platform];
  const vertical = platform === "tiktok";
  const lines = wrapTitle(post.title, 28);
  const fontSize = lines.length > 5 ? 42 : 52;
  const lineHeight = fontSize * 1.25;
  const titleTop = vertical ? 1210 : 885;
  const imageY = vertical ? 280 : 230;
  const imageH = vertical ? 820 : 560;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="1080" height="${height}" fill="#0D0D0D"/>
    <rect x="${vertical ? 100 : 72}" y="${vertical ? 170 : 88}" width="64" height="6" rx="3" fill="#00FF87"/>
    <text x="${vertical ? 100 : 72}" y="${vertical ? 232 : 158}" font-family="monospace" font-size="48" font-weight="bold" fill="#E8E8E8">vicio<tspan fill="#00FF87">&lt;code&gt;</tspan></text>
    <image x="72" y="${imageY}" width="936" height="${imageH}" href="${imageData}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="72" y="${imageY + imageH - 8}" width="936" height="8" fill="#00FF87"/>
    <text x="${vertical ? 100 : 72}" y="${titleTop - 44}" font-family="sans-serif" font-size="23" font-weight="bold" letter-spacing="2" fill="#FFD700">${escapeXml(categoryLabel(post.category).toLocaleUpperCase("pt-BR"))}</text>
    <text font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="#E8E8E8">${lines.map((line, i) => `<tspan x="${vertical ? 100 : 72}" y="${titleTop + i * lineHeight}">${escapeXml(line)}</tspan>`).join("")}</text>
    <text x="${vertical ? 100 : 72}" y="${vertical ? 1655 : 1245}" font-family="monospace" font-size="27" fill="#00FF87">LEIA O ARTIGO COMPLETO</text>
    <text x="${vertical ? 100 : 72}" y="${vertical ? 1702 : 1292}" font-family="sans-serif" font-size="26" fill="#E8E8E8">viciocode.com · Link na bio</text>
  </svg>`;
}