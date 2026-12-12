import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readChoice, saveChoices, canTrack, needsAnswer, onConsentChange } from "@/lib/consent";

const w = window as unknown as Window & { gtag: ReturnType<typeof vi.fn>; consentAskEverywhere: boolean };
beforeEach(() => {
  localStorage.clear();
  w.gtag = vi.fn();
  w.consentAskEverywhere = true;
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
});
afterEach(() => vi.useRealTimers());

describe("preferências opcionais", () => {
  it("não permite rastrear antes da escolha", async () => {
    expect(await needsAnswer(["analytics", "advertising"])).toBe(true);
    expect(await canTrack("analytics")).toBe(false);
    expect(await canTrack("advertising")).toBe(false);
  });
  it("a recusa nega todas as quatro finalidades do Google", async () => {
    saveChoices({ analytics: "denied", advertising: "denied" });
    expect(await canTrack("analytics")).toBe(false);
    expect(await canTrack("advertising")).toBe(false);
    expect(w.gtag).toHaveBeenCalledWith("consent", "update", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    expect(w.gtag).toHaveBeenCalledWith("consent", "update", { analytics_storage: "denied" });
  });
  it("aceitar análise não autoriza publicidade", async () => {
    saveChoices({ analytics: "granted", advertising: "denied" });
    expect(await canTrack("analytics")).toBe(true);
    expect(await canTrack("advertising")).toBe(false);
  });
  it("o sinal do navegador prevalece sobre aceitação", async () => {
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    saveChoices({ analytics: "granted", advertising: "granted" });
    expect(readChoice("analytics")).toBe("denied");
    expect(await canTrack("advertising")).toBe(false);
  });
  it("revogar comunica a mudança sem recarregar", () => {
    const changed = vi.fn();
    const stop = onConsentChange(changed);
    saveChoices({ analytics: "granted" });
    saveChoices({ analytics: "denied" });
    expect(changed).toHaveBeenCalledTimes(2);
    expect(readChoice("analytics")).toBe("denied");
    stop();
  });
  it("uma aceitação expirada volta a pedir permissão", async () => {
    localStorage.setItem("cookie_consent_analytics", JSON.stringify({ choice: "granted", at: Date.now() - 366 * 86400000 }));
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(true);
  });
});
