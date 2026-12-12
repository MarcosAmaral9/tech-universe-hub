import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  useEffect(() => {
    let active = true;
    const refresh = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setAdvertising(readChoice("advertising") === "granted");
      void needsAnswer(["analytics", "advertising"]).then((show) => { if (active) setIsVisible(show); });
    };
    const open = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setAdvertising(readChoice("advertising") === "granted");
      setSettings(true);
      setIsVisible(true);
    };
    refresh();
    window.addEventListener("open-cookie-settings", open);
    const unsubscribe = onConsentChange(refresh);
    return () => { active = false; unsubscribe(); window.removeEventListener("open-cookie-settings", open); };
  }, []);

  const save = (a: boolean, d: boolean) => {
    saveChoices({ analytics: a ? "granted" : "denied", advertising: d ? "granted" : "denied" });
    setIsVisible(false);
    setSettings(false);
  };
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 animate-fade-in" role="region" aria-label="Preferências de cookies">
      <div className="container">
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-lg max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1">
              <h3 className="font-display font-bold text-foreground mb-2">🍪 Preferências de cookies</h3>
              <p className="text-sm text-muted-foreground">
                Contamos visitas sem identificar você. Se aceitar, também medimos cliques e ações,
                usando cookies de análise, e permitimos cookies de publicidade para anúncios personalizados.
                Isso nos ajuda a melhorar o site. Saiba mais na{" "}
                <Link to="/privacidade" className="text-primary hover:underline">Política de Privacidade</Link>.
              </p>
              {settings && <div className="mt-4 space-y-3 text-sm">
                <p>Necessários: sempre ativos para sessão e preferências essenciais.</p>
                {gpc && <p>O sinal de privacidade do seu navegador mantém as opções abaixo desativadas.</p>}
                <label className="flex items-center gap-3"><input type="checkbox" checked={analytics && !gpc} disabled={gpc}
                  onChange={(e) => setAnalytics(e.target.checked)} />Análise de visitas, fornecida pelo Google Analytics e Lovable</label>
                <label className="flex items-center gap-3"><input type="checkbox" checked={advertising && !gpc} disabled={gpc}
                  onChange={(e) => setAdvertising(e.target.checked)} />Publicidade, fornecida pelo Google AdSense</label>
                <Button variant="outline" onClick={() => save(analytics, advertising)}>Salvar preferências</Button>
              </div>}
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <Button variant="outline" size="sm" onClick={() => save(false, false)}>Recusar todos</Button>
              <Button variant="outline" size="sm" onClick={() => save(true, true)}>Aceitar todos</Button>
              <Button variant="ghost" size="sm" onClick={() => setSettings(!settings)}>Configurar cookies</Button>
              <Button variant="ghost" size="icon" onClick={() => save(false, false)} aria-label="Fechar e recusar cookies opcionais" className="hidden md:flex">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CookieConsent;
