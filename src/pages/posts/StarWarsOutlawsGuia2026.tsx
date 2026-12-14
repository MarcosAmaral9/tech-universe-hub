import { useEffect } from "react";
import { Calendar, Clock, User, Coins, Gamepad2, Monitor, Timer, ShoppingCart, Rocket, Scale, Package } from "lucide-react";
import { trackArticleRead } from "@/hooks/useReadingHistory";
import BackNavigation from "@/components/BackNavigation";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import AuthorBio from "@/components/AuthorBio";
import EditorialTake from "@/components/EditorialTake";
import ArticleSources from "@/components/ArticleSources";
import CategoryBadge from "@/components/CategoryBadge";
import CommentSection from "@/components/CommentSection";
import RelatedPosts from "@/components/RelatedPosts";
import { AdLeaderboard, AdRectangle } from "@/components/AdSense";
import heroImg from "@/assets/star-wars-outlaws-guia-2026.webp";

const SLUG = "star-wars-outlaws-guia-precos-edicoes-requisitos-2026";
const TITLE = "Star Wars Outlaws em 2026: Preços, Edições, Requisitos de PC e Se Vale a Pena";

const FICHA = [
  ["Desenvolvedora", "Massive Entertainment (estúdio da Ubisoft, na Suécia)"],
  ["Publicadora", "Ubisoft, em parceria com a Lucasfilm Games"],
  ["Lançamento", "30 de agosto de 2024 (PS5, Xbox Series X|S e PC via Ubisoft Store e Epic)"],
  ["Chegada à Steam", "21 de novembro de 2024, junto com a atualização 1.4"],
  ["Nintendo Switch 2", "4 de setembro de 2025, na Gold Edition"],
  ["Gênero", "Ação e aventura em mundo aberto, em terceira pessoa"],
  ["Período da saga", "Entre O Império Contra-Ataca e O Retorno de Jedi"],
  ["Modo de jogo", "Apenas um jogador (sem multiplayer)"],
  ["Classificação indicativa", "16 anos (violência, linguagem e apostas simuladas)"],
];

const EDICOES = [
  { nome: "Standard", inclui: ["Jogo base"], obs: "Para quem só quer a campanha principal." },
  { nome: "Gold", inclui: ["Jogo base", "Season Pass: DLCs Wild Card e A Pirate's Fortune", "Missão exclusiva Jabba's Gambit", "Pacote visual Kessel Runner"], obs: "Melhor custo-benefício para quem quer as duas expansões. É a única edição vendida no Switch 2." },
  { nome: "Ultimate", inclui: ["Tudo da Gold", "Artbook digital", "Pacotes visuais Rogue Infiltrator e Sabacc Shark", "Dois pacotes visuais extras lançados com a 2ª expansão"], obs: "Só acrescenta itens visuais e o artbook. Na pré-venda dava até 3 dias de acesso antecipado, vantagem que não existe mais." },
  { nome: "Ubisoft+ Premium", inclui: ["Conteúdo equivalente ao da Ultimate", "Acesso enquanto a assinatura estiver ativa"], obs: "Boa opção para zerar em um ou dois meses sem comprar o jogo." },
];

const PRECOS = [
  ["Standard (PS Store, Xbox, Steam, Ubisoft Store)", "R$ 349,90", "Chegou a R$ 69,98 em promoção na PS Store (30/11/2026)"],
  ["Gold Edition (PS Store)", "R$ 549,50", "Varia conforme a promoção"],
  ["Ultimate Edition (PS Store)", "R$ 649,50", "Chegou a R$ 162,37 em promoção"],
  ["Mídia física (PS5/Xbox, varejo)", "Varia por loja", "Encontrada a partir de cerca de R$ 142 em 30/11/2026"],
];

const REQUISITOS = [
  { nivel: "Mínimo", alvo: "1080p / 30 fps / Baixo", cpu: "Intel Core i7-8700K ou AMD Ryzen 5 3600", gpu: "GTX 1660 6 GB, RX 5600 XT 6 GB ou Intel Arc A750 8 GB (ReBAR ligado)" },
  { nivel: "Recomendado", alvo: "1080p / 60 fps / Alto", cpu: "Intel Core i5-10400 ou AMD Ryzen 5 5600X", gpu: "RTX 3060 Ti 8 GB ou RX 6700 XT 12 GB" },
  { nivel: "Entusiasta", alvo: "1440p / 60 fps / Alto", cpu: "Intel Core i5-11600K ou AMD Ryzen 7 5800X", gpu: "RTX 4070 12 GB ou RX 6800 XT 16 GB" },
  { nivel: "Ultra", alvo: "4K / 60 fps / Ultra", cpu: "Intel Core i7-12700K ou AMD Ryzen 7 5800X3D", gpu: "RTX 4080 16 GB ou RX 7900 XTX 24 GB" },
];

const TEMPO = [
  { modo: "Só a história principal", horas: "15 a 18 horas" },
  { modo: "História + missões secundárias", horas: "cerca de 25 a 35 horas" },
  { modo: "100% (todas as atividades)", horas: "40 horas ou mais" },
  { modo: "Cada expansão (Wild Card / A Pirate's Fortune)", horas: "algumas horas cada" },
];

const FAQ: [string, string][] = [
  ["Quanto custa Star Wars Outlaws no Brasil?", "O preço cheio da edição Standard é R$ 349,90 nas lojas digitais. A Gold custa R$ 549,50 e a Ultimate R$ 649,50 na PlayStation Store. Em promoções, a Standard já chegou a R$ 69,98 (consulta de 30/11/2026)."],
  ["Qual a diferença entre as edições Standard, Gold e Ultimate?", "A Standard tem só o jogo base. A Gold soma o Season Pass, com as expansões Wild Card e A Pirate's Fortune e a missão Jabba's Gambit. A Ultimate acrescenta apenas artbook digital e pacotes visuais."],
  ["Em quais plataformas Star Wars Outlaws está disponível?", "PlayStation 5, Xbox Series X|S, PC (Steam, Epic Games Store e Ubisoft Store), Nintendo Switch 2, Amazon Luna e Ubisoft+. Não há versão para PS4, Xbox One ou Switch 1."],
  ["Quanto tempo dura Star Wars Outlaws?", "A história principal leva de 15 a 18 horas. Com missões secundárias, cerca de 25 a 35 horas, e o 100% passa de 40 horas."],
  ["Quais são os requisitos mínimos no PC?", "Core i7-8700K ou Ryzen 5 3600, 16 GB de RAM em dual-channel, GTX 1660 6 GB ou RX 5600 XT e 65 GB livres. É obrigatório ter um SSD para rodar o jogo."],
  ["Star Wars Outlaws tem multiplayer?", "Não. É uma aventura exclusivamente para um jogador."],
  ["Star Wars Outlaws tem português?", "Sim. O jogo tem legendas e interface em português do Brasil nas lojas brasileiras; confirme a dublagem na página da sua loja antes de comprar."],
  ["Vale a pena comprar Star Wars Outlaws em 2026?", "Em promoção, sim, principalmente a Gold Edition. As atualizações corrigiram boa parte das críticas do lançamento à furtividade e ao combate."],
];

const StarWarsOutlawsGuia2026 = () => {
  useEffect(() => {
    trackArticleRead(SLUG, TITLE, "geek");
  }, []);

  return (
    <article className="container py-8 max-w-4xl mx-auto">
      <BackNavigation category="geek" portalPath="/geek/star-wars" portalLabel="Portal Star Wars" />

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CategoryBadge category="geek" size="lg" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-geek/30 bg-geek/10 px-3 py-1 text-sm font-semibold text-geek">
            <Rocket className="h-4 w-4" /> Mundo aberto · Ação · Star Wars
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-bold mt-4 mb-4">{TITLE}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><User className="h-4 w-4" />VICIO&lt;CODE&gt;</span>
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />30 de Novembro, 2026</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4" />14 min de leitura</span>
        </div>
        <ShareWhatsApp />
        <AuthorBio category="geek" publishedAt="30 de Novembro, 2026" />
      </header>

      <figure className="mb-8">
        <img src={heroImg} alt="Fora-da-lei encapuzado ao lado de uma speeder em um posto de fronteira num planeta de savana ao pôr do sol" width={1536} height={864} className="w-full rounded-xl object-cover" fetchPriority="high" />
        <figcaption className="mt-2 text-xs text-muted-foreground">Ilustração editorial inspirada no clima do jogo; não é imagem oficial.</figcaption>
      </figure>

      <div className="prose prose-invert prose-lg max-w-none">
        <p className="lead">
          <em>Star Wars Outlaws</em> é o primeiro jogo de Star Wars em mundo aberto. Ele foi desenvolvido pela Massive Entertainment, o mesmo estúdio de <em>The Division</em> e <em>Avatar: Frontiers of Pandora</em>. Lançado em agosto de 2024, o jogo recebeu duas expansões, uma versão para Nintendo Switch 2 e várias atualizações que mudaram bastante a experiência.
        </p>
        <p>
          Neste guia você encontra os preços em reais, as diferenças entre as edições, quanto tempo leva para zerar, os requisitos de PC, as plataformas e onde comprar. No fim, damos nossa opinião sobre se vale a pena comprar em 2026. Todas as informações vêm de fontes oficiais e de veículos especializados, listados ao final, e não há spoilers da história.
        </p>

        <h2 className="flex items-center gap-3"><Gamepad2 className="h-7 w-7 text-geek" />Ficha técnica</h2>
        <div className="not-prose my-6 overflow-x-auto rounded-xl border border-geek/30 bg-gradient-to-br from-geek/10 to-card/60">
          <table className="w-full text-sm">
            <tbody>
              {FICHA.map(([k, v]) => (
                <tr key={k} className="border-b border-geek/15 last:border-0">
                  <th className="p-3 text-left font-semibold text-geek whitespace-nowrap">{k}</th>
                  <td className="p-3 text-foreground/90">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Sobre o que é o jogo</h2>
        <p>
          Você controla Kay Vess, uma ladra de pequenos golpes que vive no submundo da galáxia, acompanhada de Nix, uma criaturinha leal que ajuda em combate e na exploração. A história se passa entre <em>O Império Contra-Ataca</em> e <em>O Retorno de Jedi</em>, quando o Império ainda domina e os sindicatos do crime disputam território.
        </p>
        <p>
          Para se livrar de uma recompensa pela própria cabeça, Kay precisa montar uma equipe para um grande assalto na Orla Exterior. A jornada passa por planetas novos, como a savana de Toshara, e por lugares conhecidos, como as dunas de Tatooine, além do espaço, onde você pilota a nave Trailblazer.
        </p>

        <h2>Como é a jogabilidade</h2>
        <p>
          O jogo mistura exploração, furtividade e tiroteios. A pistola blaster de Kay tem modos de disparo que você melhora ao longo da campanha. Nix distrai inimigos, aciona painéis e pega objetos à distância. Em várias missões, dá para escolher entre entrar atirando ou passar sem ser visto.
        </p>
        <p>
          Nos planetas, você anda a pé ou em uma speeder. No espaço, a Trailblazer participa de combates contra o Império e piratas. Há cantinas, minijogos como o sabacc (o jogo de cartas da saga), mercadores e contratos.
        </p>
        <p>
          O destaque é o sistema de reputação: quatro sindicatos (Pyke, Crimson Dawn, Hutt e Ashiga) reagem às suas escolhas. Trabalhar para um pode irritar outro, o que abre ou fecha áreas, preços e missões. O Império também tem um nível de procurado que sobe conforme você chama atenção.
        </p>
        <p>
          Desde a atualização 1.4, de novembro de 2024, ser descoberto não encerra mais a maioria das missões furtivas, e a inteligência dos inimigos ficou melhor. A atualização 1.6 permitiu atirar livremente da speeder e trocar rapidamente entre armas pesadas e a blaster.
        </p>

        <AdLeaderboard className="my-8" />

        <h2 className="flex items-center gap-3"><Package className="h-7 w-7 text-geek" />Versões e diferenças entre as edições</h2>
        <p>
          A Ubisoft vende o jogo em três edições, além do acesso por assinatura. A diferença real está no Season Pass: é ele que dá acesso às duas expansões de história. O resto é visual.
        </p>
        <div className="not-prose my-6 grid gap-4 md:grid-cols-2">
          {EDICOES.map((e) => (
            <div key={e.nome}>
              <h3 className="mb-2 font-display text-xl font-bold text-geek">{e.nome}</h3>
              <div className="rounded-xl border border-geek/25 bg-gradient-to-br from-geek/10 to-card/70 p-5">
                <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                  {e.inclui.map((i) => <li key={i}>{i}</li>)}
                </ul>
                <p className="mt-3 text-sm text-muted-foreground">{e.obs}</p>
              </div>
            </div>
          ))}
        </div>

        <h2>As expansões: Wild Card e A Pirate's Fortune</h2>
        <p>
          <strong>Wild Card</strong> saiu em 21 de novembro de 2024. Kay é contratada para se infiltrar em um torneio de sabacc e cruza o caminho de Lando Calrissian. Para jogar, é preciso concluir antes as missões "The Gunsmith" e "The High Roller" do jogo base.
        </p>
        <p>
          <strong>A Pirate's Fortune</strong> chegou em 15 de maio de 2025. Kay e Nix se juntam a Hondo Ohnaka contra a pirata Stinger Tash e seus Rokana Raiders. A expansão também traz a Miyuki Trade League, com recompensas para a Trailblazer em troca de contrabando. Ela exige terminar a campanha principal.
        </p>
        <p>
          O Season Pass pode ser comprado separado por quem já tem a edição Standard, mas, na prática, a Gold Edition em promoção costuma sair mais barata que somar o jogo e o passe.
        </p>

        <h2 className="flex items-center gap-3"><Coins className="h-7 w-7 text-geek" />Preços em reais</h2>
        <p>
          Os valores abaixo foram consultados em 30 de novembro de 2026 nas lojas oficiais e em comparadores de preço brasileiros. Promoções mudam o valor com frequência, então confira a loja no dia da compra.
        </p>
        <div className="not-prose my-6 overflow-x-auto rounded-xl border border-geek/30 bg-card/70">
          <table className="w-full text-sm">
            <thead className="bg-geek/15 text-left">
              <tr><th className="p-3">Edição</th><th className="p-3">Preço cheio</th><th className="p-3">Observação</th></tr>
            </thead>
            <tbody>
              {PRECOS.map(([a, b, c]) => (
                <tr key={a} className="border-t border-geek/15">
                  <td className="p-3 font-semibold">{a}</td>
                  <td className="p-3 text-geek font-bold whitespace-nowrap">{b}</td>
                  <td className="p-3 text-muted-foreground">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          No lançamento, em 2024, a Standard custava R$ 349,90 e a Ultimate R$ 649,50 na PlayStation Store. Dois anos depois, o preço cheio continua o mesmo, mas os descontos de 70% a 80% ficaram comuns nas grandes promoções.
        </p>

        <h2 className="flex items-center gap-3"><Timer className="h-7 w-7 text-geek" />Quanto tempo de gameplay</h2>
        <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
          {TEMPO.map((t) => (
            <div key={t.modo} className="rounded-xl border border-geek/25 bg-geek/10 p-4">
              <p className="text-sm text-muted-foreground">{t.modo}</p>
              <p className="mt-1 font-display text-xl font-bold text-geek">{t.horas}</p>
            </div>
          ))}
        </div>
        <p>
          Os tempos vêm de estimativas da comunidade HowLongToBeat e de testes de veículos especializados. Quem explora com calma, joga muito sabacc e faz os contratos dos sindicatos passa facilmente das 40 horas.
        </p>

        <h2 className="flex items-center gap-3"><Monitor className="h-7 w-7 text-geek" />Requisitos de PC</h2>
        <p>
          Todos os níveis pedem Windows 10 ou 11 de 64 bits, 16 GB de RAM em dual-channel e 65 GB de espaço. A Ubisoft exige SSD para rodar o jogo. As metas de desempenho oficiais consideram o upscaler (DLSS, FSR ou XeSS) no modo qualidade.
        </p>
        <div className="not-prose my-6 space-y-4">
          {REQUISITOS.map((r) => (
            <div key={r.nivel}>
              <h3 className="mb-2 font-display text-lg font-bold text-geek">{r.nivel} <span className="text-sm font-normal text-muted-foreground">— {r.alvo}</span></h3>
              <div className="rounded-xl border border-geek/25 bg-card/70 p-4 text-sm">
                <p><strong className="text-foreground">Processador:</strong> <span className="text-muted-foreground">{r.cpu}</span></p>
                <p className="mt-1"><strong className="text-foreground">Placa de vídeo:</strong> <span className="text-muted-foreground">{r.gpu}</span></p>
              </div>
            </div>
          ))}
        </div>
        <p>
          No PC, o jogo suporta ray tracing, DLSS 3.5 com geração de quadros, FSR 3, XeSS, taxa de quadros sem limite, monitores ultrawide e múltiplas telas. Na Steam, ele também pede uma conta Ubisoft Connect.
        </p>

        <AdRectangle className="my-8" />

        <h2>Plataformas e desempenho</h2>
        <ul>
          <li><strong>PlayStation 5 e PS5 Pro:</strong> modos de qualidade e desempenho; o PS5 Pro recebeu melhorias próprias.</li>
          <li><strong>Xbox Series X|S:</strong> versão nativa. Não existe versão para Xbox One.</li>
          <li><strong>PC:</strong> Steam, Epic Games Store e Ubisoft Store.</li>
          <li><strong>Nintendo Switch 2:</strong> desde 4 de setembro de 2025, com mira por giroscópio, toque na tela para menus e meta de até 30 fps na TV e no portátil. A versão física é um Game-Key Card, que baixa o jogo pela internet.</li>
          <li><strong>Nuvem e assinatura:</strong> Amazon Luna e Ubisoft+ Premium.</li>
        </ul>
        <p>
          O progresso é compartilhado entre plataformas pela conta Ubisoft Connect, então dá para começar no console e continuar no Switch 2, por exemplo.
        </p>

        <h2 className="flex items-center gap-3"><ShoppingCart className="h-7 w-7 text-geek" />Onde comprar</h2>
        <ul>
          <li><strong>PlayStation Store</strong> e <strong>Microsoft Store</strong> para as versões digitais de console.</li>
          <li><strong>Steam</strong>, <strong>Epic Games Store</strong> e <strong>Ubisoft Store</strong> no PC.</li>
          <li><strong>Nintendo eShop</strong> para o Switch 2.</li>
          <li><strong>Varejo</strong> (Amazon, Kabum, Mercado Livre e outras lojas) para mídia física de PS5 e Xbox.</li>
        </ul>
        <p>
          Prefira lojas oficiais ou revendedores conhecidos. Chaves muito baratas em sites desconhecidos podem ser revogadas, e o jogo depende de uma conta Ubisoft vinculada.
        </p>

        <h2>Recepção da crítica</h2>
        <p>
          No lançamento, o jogo recebeu notas na faixa de 75 a 77 no Metacritic (75 no Xbox, 76 no PS5 e 77 no PC). A crítica elogiou a ambientação, os planetas e a fidelidade ao clima da trilogia clássica. As principais reclamações foram a furtividade rígida, a inteligência dos inimigos e bugs. A Ubisoft admitiu que as vendas ficaram abaixo do esperado e, em resposta, lançou atualizações focadas exatamente nesses pontos.
        </p>

        <h2 className="flex items-center gap-3"><Scale className="h-7 w-7 text-geek" />Vale a pena comprar?</h2>
        <div className="not-prose my-6 grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-display text-lg font-bold text-geek">Compre se você…</h3>
            <ul className="list-disc space-y-1 rounded-xl border border-geek/25 bg-geek/10 p-5 pl-9 text-sm">
              <li>é fã de Star Wars e quer explorar a galáxia como um fora-da-lei;</li>
              <li>gosta de mundos abertos com exploração e furtividade;</li>
              <li>encontrar a Gold Edition em promoção;</li>
              <li>quer um jogo de 20 a 40 horas, sem compromisso com multiplayer.</li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-display text-lg font-bold text-secondary">Espere ou evite se você…</h3>
            <ul className="list-disc space-y-1 rounded-xl border border-secondary/25 bg-secondary/10 p-5 pl-9 text-sm">
              <li>procura combate tão profundo quanto o de jogos de ação dedicados;</li>
              <li>não gosta de missões furtivas;</li>
              <li>tem um PC abaixo do mínimo ou sem SSD;</li>
              <li>quer pagar o preço cheio de R$ 349,90 — as promoções são frequentes.</li>
            </ul>
          </div>
        </div>
        <p>
          Em resumo, o <em>Star Wars Outlaws</em> de 2026 é bem melhor que o do lançamento. Pelo preço de promoção, entrega uma boa aventura com cara de filme da trilogia clássica.
        </p>

        <h2>Perguntas frequentes</h2>
        <div className="not-prose my-6 space-y-4">
          {FAQ.map(([q, a]) => (
            <section key={q} className="rounded-lg border border-geek/20 bg-card/70 p-5">
              <h3 className="font-display font-bold text-geek">{q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </section>
          ))}
        </div>
      </div>

      <EditorialTake category="geek" title="Análise do Marcos: o melhor momento para entrar na Orla Exterior">
        <p>
          <em>Star Wars Outlaws</em> acerta no que mais importa para um fã: a sensação de estar dentro da galáxia. Entrar numa cantina de Toshara, apostar no sabacc e sair de speeder pela savana tem cara de cena cortada da trilogia original.
        </p>
        <p>
          O lançamento tropeçou, mas as atualizações deixaram a furtividade menos punitiva e o combate mais livre. Hoje, com a Gold Edition em promoção e as duas expansões incluídas, é o momento ideal para quem ficou em dúvida em 2024.
        </p>
      </EditorialTake>

      <ArticleSources
        category="geek"
        sources={[
          { title: "Contents of Star Wars Outlaws editions", url: "https://www.ubisoft.com/en-us/help/star-wars-outlaws/purchases-and-rewards/article/contents-of-star-wars-outlaws-editions/000107706", publisher: "Ubisoft Help", accessedAt: "Novembro 2026" },
          { title: "Star Wars Outlaws Now Available on Nintendo Switch 2", url: "https://news.ubisoft.com/en-us/article/5yG2lSsv3rvVH2J1zhHRY0/star-wars-outlaws-now-available-on-nintendo-switch-2", publisher: "Ubisoft News", accessedAt: "Novembro 2026" },
          { title: "Switch 2 Release FAQ", url: "https://www.ubisoft.com/en-us/game/star-wars/outlaws/news-updates/1kKhQ1Heps7YmSJdFiV87L/switch-2-release-faq", publisher: "Ubisoft", accessedAt: "Novembro 2026" },
          { title: "Steal a Look at Star Wars Outlaws: A Pirate's Fortune, Available May 15", url: "https://www.starwars.com/news/star-wars-celebration-2025-star-wars-outlaws-a-pirates-fortune", publisher: "StarWars.com", accessedAt: "Novembro 2026" },
          { title: "Star Wars Outlaws Ultimate Edition", url: "https://store.epicgames.com/en-US/p/star-wars-outlaws--ultimate-edition", publisher: "Epic Games Store", accessedAt: "Novembro 2026" },
          { title: "Star Wars Outlaws Gold Edition for Nintendo Switch 2", url: "https://www.nintendo.com/us/store/products/star-wars-outlaws-gold-edition-switch-2/", publisher: "Nintendo", accessedAt: "Novembro 2026" },
          { title: "Star Wars Outlaws Reviews", url: "https://www.metacritic.com/game/star-wars-outlaws/", publisher: "Metacritic", accessedAt: "Novembro 2026" },
          { title: "Star Wars Outlaws — comparador de preços no Brasil", url: "https://gamehunter.com.br/jogo/star-wars-outlaws", publisher: "Game Hunter", accessedAt: "30 Novembro 2026" },
        ]}
      />

      <RelatedPosts currentSlug={SLUG} />
      <CommentSection postId={SLUG} postTitle={TITLE} category="geek" />
    </article>
  );
};

export default StarWarsOutlawsGuia2026;
