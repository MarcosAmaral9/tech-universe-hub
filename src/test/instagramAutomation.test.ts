import { it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

it("exercita as regras PHP da campanha sem chamar Instagram nem o banco da Hostinger", async () => {
  const root = mkdtempSync(path.join(tmpdir(), "instagram-rules-"));
  try {
    mkdirSync(path.join(root, "assets/social/reels"), { recursive: true }); mkdirSync(path.join(root, "post"));
    await sharp({ create: { width: 1080, height: 1350, channels: 3, background: "#0D0D0D" } }).jpeg().toFile(path.join(root, "assets/social/primeiro-instagram.jpg"));
    await sharp({ create: { width: 1080, height: 1920, channels: 3, background: "#0D0D0D" } }).jpeg().toFile(path.join(root, "assets/social/primeiro-tiktok.jpg"));
    writeFileSync(path.join(root, "post/primeiro.html"), '<link rel="canonical" href="https://viciocode.com/post/primeiro"><article>Artigo real</article>');
    writeFileSync(path.join(root, "assets/social/queue.json"), JSON.stringify({ version: 1, posts: ["primeiro", "segundo"].map((slug, index) => ({ slug, title: slug, caption: `Leia https://viciocode.com/post/${slug}`, date: "2026-01-19", order: index + 1, url: `https://viciocode.com/post/${slug}`, instagram: { artwork: `/assets/social/${slug}-instagram.jpg` } })) }));
    const php = process.env.PHP_BIN || "php";
    const args = ["scripts/test-instagram.php", path.resolve("public/api.php"), root];
    let result = spawnSync(php, args, { encoding: "utf8" });
    if (result.error && "code" in result.error && result.error.code === "ENOENT") result = spawnSync("nix", ["shell", "nixpkgs#php", "-c", "php", ...args], { encoding: "utf8", timeout: 60000 });
    expect(result.status, result.stdout + result.stderr).toBe(0);
    const checks = JSON.parse(result.stdout);
    expect(checks).toContain("resposta perdida nunca reenviada");
    expect(checks).toContain("artigo posterior confirmado vira novidade");
    expect(checks.length).toBeGreaterThanOrEqual(24);
  } finally { rmSync(root, { recursive: true, force: true }); }
}, 60000);

it.each(["paused", "idle", "published", "processing"])("o agendamento reconhece resultado %s", status => {
  const script = `globalThis.fetch=async()=>({status:200,ok:true,json:async()=>({status:${JSON.stringify(status)}})});await import('./scripts/refresh-social.mjs');`;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], { env: { ...process.env, HOSTINGER_CRON_SECRET: "test-only-not-a-real-key" }, encoding: "utf8" });
  expect(result.status).toBe(0); expect(result.stdout).toContain(status);
});

it("resultado incerto falha sem repetir a chamada de publicação", () => {
  const script = `let calls=0;globalThis.fetch=async()=>{calls++;return {status:422,ok:false,json:async()=>({error:'Conferência necessária'})}};await import('./scripts/refresh-social.mjs');console.log('calls='+calls);`;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], { env: { ...process.env, HOSTINGER_CRON_SECRET: "test-only-not-a-real-key" }, encoding: "utf8" });
  expect(result.status).toBe(1); expect(result.stdout).toContain("calls=1"); expect(result.stderr).not.toContain("test-only-not-a-real-key");
});