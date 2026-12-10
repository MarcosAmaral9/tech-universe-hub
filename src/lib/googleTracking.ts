import { canTrack, onConsentChange } from "./consent";

/** Basic consent mode: Google Analytics is not downloaded before permission. */
export function initGoogleTracking() {
  let initialized = false;
  const refresh = async () => {
    if (!(await canTrack("analytics")) || initialized) return;
    initialized = true;
    const w = window as Window & { gtag?: (...args: unknown[]) => void };
    w.gtag?.("js", new Date());
    w.gtag?.("config", "G-XDJ1D1LJMK", { send_page_view: true });
    const script = document.createElement("script");
    script.id = "google-analytics-script";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-XDJ1D1LJMK";
    document.head.appendChild(script);
  };
  void refresh();
  return onConsentChange(() => { void refresh(); });
}
