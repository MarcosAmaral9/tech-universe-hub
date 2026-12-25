// @vitest-environment node
import { expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

it("prepara fila completa, Instagram desligado e TikTok manual com artes nas dimensões combinadas", async () => {
  const out = mkdtempSync(path.join(tmpdir(), "social-release-"));
  try {
    execFileSync(process.execPath, ["scripts/prepare-social-queue.mjs"], { env: { ...process.env, STATIC_OUTPUT_DIR: out, SOCIAL_ARTWORK_LIMIT: "1" }, timeout: 60000 });
    const manifest = JSON.parse(readFileSync(path.join(out, "assets/social/queue.json"), "utf8"));
    expect(manifest.total).toBe(255);
    expect(manifest.days).toBe(128);
    expect(manifest.automationEnabled).toBe(false);
    expect(manifest.tiktokMode).toBe("manual");
    expect(manifest.posts.every(p => p.instagram.status === "awaiting_activation" && p.tiktok.status === "manual")).toBe(true);
    for (const [platform, height] of [["instagram", 1350], ["tiktok", 1920]] as const) {
      const file = path.join(out, manifest.posts[0][platform].artwork.slice(1));
      const metadata = await sharp(file).metadata();
      expect(metadata.width).toBe(1080);
      expect(metadata.height).toBe(height);
      expect(metadata.format).toBe("jpeg");
    }
  } finally { rmSync(out, { recursive: true, force: true }); }
}, 60000);