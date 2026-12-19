import { expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

it("gera capas JPEG 1200×630 sem ImageMagick disponível no PATH", async () => {
  const output = mkdtempSync(path.join(tmpdir(), "og-images-"));
  try {
    execFileSync(process.execPath, ["scripts/generate-og-images.mjs"], {
      cwd: process.cwd(),
      env: { ...process.env, PATH: "", STATIC_OUTPUT_DIR: output },
      timeout: 60000,
    });
    const directory = path.join(output, "assets", "og");
    const images = readdirSync(directory);
    expect(images.length).toBeGreaterThan(0);
    expect(images).toContain("carros-combustao-queda-precos-eletricos-chineses-2026.jpg");
    for (const image of images) {
      const metadata = await sharp(path.join(directory, image)).metadata();
      expect(metadata.format).toBe("jpeg");
      expect(metadata.width).toBe(1200);
      expect(metadata.height).toBe(630);
      expect(metadata.exif).toBeUndefined();
    }
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}, 60000);