import { CheckCircle2, Gamepad2, ShieldAlert, Sparkles } from "lucide-react";

/**
 * Bloco de atualização pós-lançamento compartilhado pelos artigos de GTA VI.
 * Apenas fatos confirmados por Rockstar, Take-Two, Sony, Microsoft ou imprensa
 * especializada. Revisado em 23/11/2026.
 */
export const GTA_VI_REVIEWED_AT = "23 de novembro de 2026";

const status = [
  "Lançado em 19 de novembro de 2026 para PS5 e Xbox Series X|S.",
  "No Xbox One, só por streaming no Xbox Cloud Gaming, com compra separada do jogo. Não existe versão de PS4.",
  "PC e Nintendo Switch 2 continuam sem anúncio oficial da Rockstar.",
  "Preços variam por edição, loja e região; consulte a página oficial do produto antes de comprar.",
  "A Take-Two informou estimativa de US$ 3,79 bilhões em vendas no varejo no primeiro dia; consulte a nota no Metacritic por plataforma.",
  "O novo GTA Online ainda não tem data confirmada pela Rockstar.",
];

const gameplay = [
  { t: "Jason e Lucia", d: "A história acompanha Jason Duval e Lucia Caminos. Os detalhes dos protagonistas devem ser conferidos no material oficial da Rockstar." },
  { t: "Vice City e Leonida", d: "Vice City faz parte do estado fictício de Leonida. As localidades apresentadas no material oficial ajudam a contextualizar a ambientação." },
];

export default function GtaViLaunchUpdate() {
  return (
    <aside className="not-prose my-8 rounded-2xl border border-primary/40 bg-primary/5 p-5 md:p-6">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary">
        <Sparkles className="h-4 w-4" /> Atualizado após o lançamento · {GTA_VI_REVIEWED_AT}
      </p>
      <h2 className="mt-2 text-xl md:text-2xl font-bold text-foreground">GTA VI já foi lançado: o que está confirmado</h2>
      <ul className="mt-4 space-y-2">
        {status.map((s) => (
          <li key={s} className="flex gap-2 text-sm md:text-base text-muted-foreground leading-relaxed">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>{s}</span>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 flex items-center gap-2 text-lg font-bold text-foreground">
        <Gamepad2 className="h-5 w-5 text-secondary" /> Protagonistas e ambientação
      </h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {gameplay.map((g) => (
          <div key={g.t} className="rounded-xl border border-border bg-card/60 p-4">
            <p className="font-semibold text-foreground">{g.t}</p>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{g.d}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 flex gap-2 text-xs text-muted-foreground leading-relaxed">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          Desempenho depende da plataforma e da versão do jogo; não apresentamos resolução, taxa de quadros
          ou mecânicas específicas como confirmadas sem referência técnica identificável.
          Consulte <a className="underline" href="https://www.rockstargames.com/VI/out-now" target="_blank" rel="noopener noreferrer">Rockstar Games</a>,
          <a className="underline" href="https://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records" target="_blank" rel="noopener noreferrer">o comunicado da Take-Two</a> e
          <a className="underline" href="https://www.metacritic.com/game/grand-theft-auto-vi/" target="_blank" rel="noopener noreferrer">Metacritic</a>.
        </span>
      </p>
    </aside>
  );
}
