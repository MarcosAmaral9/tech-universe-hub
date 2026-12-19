import { Link } from "react-router-dom";
import DynamicSEO from "@/components/DynamicSEO";
import BackNavigation from "@/components/BackNavigation";
import AuthorBio from "@/components/AuthorBio";
import ArticleSources from "@/components/ArticleSources";
import CommentSection from "@/components/CommentSection";
import {
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  Clapperboard,
  ExternalLink,
  Film,
  History,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { blogPosts } from "@/data/posts";
import { formatStarWarsDate, starWarsCatalog, type StarWarsTitle } from "@/data/starWarsCatalog";
import heroImg from "@/assets/star-wars-guerra-dos-clones-guia-2026.webp";

const portalSources = [
  {
    title: "Star Wars Films — catálogo e fichas oficiais",
    url: "https://www.starwars.com/films",
    publisher: "StarWars.com / Lucasfilm",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Star Wars Series — catálogo e fichas oficiais",
    url: "https://www.starwars.com/series/",
    publisher: "StarWars.com / Lucasfilm",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Star Wars Movies and Series Viewing Guide",
    url: "https://www.starwars.com/news/star-wars-movies-and-series-guide",
    publisher: "StarWars.com",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Our Story — história da Lucasfilm",
    url: "https://www.lucasfilm.com/who-we-are/our-story/",
    publisher: "Lucasfilm",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Getting to Know the Lucasfilm Timeline",
    url: "https://www.lucasfilm.com/news/getting-to-know-the-lucasfilm-timeline/",
    publisher: "Lucasfilm",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Disney to Acquire Lucasfilm",
    url: "https://thewaltdisneycompany.com/news/disney-acquire-lucasfilm/",
    publisher: "The Walt Disney Company",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Star Wars: em que ordem ver os filmes e séries da franquia",
    url: "https://www.disney.com.br/novidades/star-wars-em-que-ordem-ver-os-filmes-e-series-da-franquia",
    publisher: "Disney Brasil",
    accessedAt: "Dezembro de 2026",
  },
  {
    title: "Star Wars no Disney+",
    url: "https://www.starwars.com/disneyplus",
    publisher: "StarWars.com / Disney+",
    accessedAt: "Dezembro de 2026",
  },
];

const releasedTitles = starWarsCatalog.filter((item) => item.status === "released");
const releasedFilms = releasedTitles.filter((item) => item.format === "film");
const liveActionSeries = releasedTitles.filter((item) => item.format === "live-action");
const animations = releasedTitles.filter((item) => item.format === "animation");
const upcomingFilms = starWarsCatalog.filter((item) => item.format === "film" && item.status === "upcoming");

const stats = [
  { label: "Primeiro filme", value: "1977" },
  { label: "Filmes lançados", value: String(releasedFilms.length) },
  { label: "Séries live-action", value: String(liveActionSeries.length) },
  { label: "Animações e especiais", value: String(animations.length) },
];

const TitleCard = ({ item }: { item: StarWarsTitle }) => {
  const titleId = `catalogo-${item.id}`;
  const displayTitle = item.titlePt ?? item.title;

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col rounded-2xl border border-yellow-500/20 bg-card p-5 transition-colors hover:border-yellow-400/50"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full border border-yellow-500/25 bg-yellow-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-yellow-300">
          {item.format === "film" ? "Filme" : item.format === "live-action" ? "Live-action" : "Animação"}
        </span>
        <span className={`text-right text-xs font-semibold ${item.status === "upcoming" ? "text-sky-300" : "text-emerald-300"}`}>
          {item.statusLabel}
        </span>
      </div>

      <h3 id={titleId} className="font-display text-xl font-bold leading-snug text-foreground">
        {displayTitle}
      </h3>
      {item.titlePt && item.titlePt !== item.title && (
        <p className="mt-1 text-sm italic text-muted-foreground">{item.title}</p>
      )}

      <dl className="mt-5 space-y-3 text-sm leading-relaxed">
        <div className="grid grid-cols-[92px_1fr] gap-3">
          <dt className="font-semibold text-yellow-300">Estreia</dt>
          <dd className="text-foreground">{formatStarWarsDate(item.releaseDate)}</dd>
        </div>
        {item.endDate && (
          <div className="grid grid-cols-[92px_1fr] gap-3">
            <dt className="font-semibold text-muted-foreground">Encerramento</dt>
            <dd className="text-muted-foreground">{formatStarWarsDate(item.endDate)}</dd>
          </div>
        )}
        {item.duration && (
          <div className="grid grid-cols-[92px_1fr] gap-3">
            <dt className="font-semibold text-muted-foreground">Duração</dt>
            <dd className="text-muted-foreground">{item.duration}</dd>
          </div>
        )}
        {item.quantity && (
          <div>
            <dt className="font-semibold text-muted-foreground">Formato e quantidade</dt>
            <dd className="mt-0.5 text-muted-foreground">{item.quantity}</dd>
          </div>
        )}
        {item.director && (
          <div>
            <dt className="font-semibold text-muted-foreground">Direção</dt>
            <dd className="mt-0.5 text-muted-foreground">{item.director}</dd>
          </div>
        )}
        {item.creator && (
          <div>
            <dt className="font-semibold text-muted-foreground">Criação e créditos</dt>
            <dd className="mt-0.5 text-muted-foreground">{item.creator}</dd>
          </div>
        )}
        {item.studio && (
          <div>
            <dt className="font-semibold text-muted-foreground">Produção</dt>
            <dd className="mt-0.5 text-muted-foreground">{item.studio}</dd>
          </div>
        )}
        {item.platform && (
          <div>
            <dt className="font-semibold text-muted-foreground">Exibição</dt>
            <dd className="mt-0.5 text-muted-foreground">{item.platform}</dd>
          </div>
        )}
      </dl>

      {item.note && (
        <p className="mt-4 rounded-lg border border-border/70 bg-secondary/40 p-3 text-sm leading-relaxed text-muted-foreground">
          {item.note}
        </p>
      )}

      <a
        href={item.officialUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-yellow-400 hover:text-yellow-300"
        aria-label={`Abrir fonte oficial de ${displayTitle} em nova aba`}
      >
        Fonte oficial <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
    </article>
  );
};

const CatalogGrid = ({ items }: { items: StarWarsTitle[] }) => (
  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    {items.map((item) => <TitleCard key={item.id} item={item} />)}
  </div>
);

const SectionHeading = ({ id, icon: Icon, title, description }: {
  id: string;
  icon: typeof Film;
  title: string;
  description: string;
}) => (
  <div className="mb-7 max-w-4xl">
    <div className="mb-3 flex items-center gap-3">
      <Icon className="h-7 w-7 text-yellow-400" aria-hidden="true" />
      <h2 id={id} className="font-display text-3xl font-bold">{title}</h2>
    </div>
    <p className="text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>
  </div>
);

/** Portal Star Wars — artigos por slug e catálogo audiovisual pela mesma fonte de dados. */
const StarWarsPortal = () => {
  const articles = blogPosts
    .filter((post) => post.slug.startsWith("star-wars-"))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const skywalkerFilms = releasedFilms.filter((item) => item.collection === "skywalker");
  const standaloneFilms = releasedFilms.filter((item) => item.collection === "standalone");
  const mainAnimations = animations.filter((item) => item.collection === "animation");
  const anthologies = animations.filter((item) => item.collection === "anthology");
  const legoTitles = animations.filter((item) => item.collection === "lego");
  const classicAnimations = animations.filter((item) => item.collection === "classic");

  return (
    <div className="min-h-screen">
      <DynamicSEO />
      <div className="container pt-4">
        <BackNavigation category="geek" />
      </div>

      <section className="relative h-[60vh] overflow-hidden md:h-[460px]">
        <img
          fetchpriority="high"
          src={heroImg}
          alt="Ilustração original de cavaleiros com espadas de energia diante de um exército de armaduras brancas"
          width={1376}
          height={768}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/10" />
        <div className="container relative flex h-full flex-col justify-end pb-12">
          <span className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-yellow-400 md:text-sm">
            Especial · Filmes · Séries · Animações · Games
          </span>
          <h1 className="mb-4 font-display text-4xl font-bold leading-tight text-white md:text-6xl">Star Wars</h1>
          <p className="max-w-3xl text-base leading-relaxed text-white/85 md:text-xl">
            A galáxia criada por George Lucas em um painel completo: datas de estreia, créditos, estúdios,
            plataformas, direitos da franquia e os guias publicados pelo VICIO&lt;CODE&gt;.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 md:gap-3">
            <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/90 backdrop-blur-sm">George Lucas</span>
            <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/90 backdrop-blur-sm">Lucasfilm</span>
            <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/90 backdrop-blur-sm">The Walt Disney Company</span>
            <span className="rounded-full border border-yellow-500/40 bg-yellow-500/20 px-3 py-1.5 text-xs font-medium text-yellow-300">
              {articles.length} {articles.length === 1 ? "guia no site" : "guias no site"}
            </span>
          </div>
        </div>
      </section>

      <section className="border-y border-yellow-500/20 bg-gradient-to-r from-yellow-500/5 via-amber-500/5 to-yellow-500/5" aria-label="Números do catálogo">
        <div className="container py-6">
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center md:border-r md:border-yellow-500/20 md:last:border-r-0">
                <div className="font-display text-2xl font-bold text-yellow-400 md:text-3xl">{stat.value}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground md:text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="sticky top-0 z-20 border-b border-border/60 bg-background/95 backdrop-blur" aria-label="Seções do portal Star Wars">
        <div className="container flex gap-2 overflow-x-auto py-3">
          <a href="#historia" className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-yellow-400/50 hover:text-yellow-300">História e direitos</a>
          <a href="#artigos" className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-yellow-400/50 hover:text-yellow-300">Artigos do site</a>
          <a href="#filmes" className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-yellow-400/50 hover:text-yellow-300">Filmes</a>
          <a href="#series" className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-yellow-400/50 hover:text-yellow-300">Séries</a>
          <a href="#animacoes" className="shrink-0 rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-yellow-400/50 hover:text-yellow-300">Animações</a>
        </div>
      </nav>

      <section id="historia" className="container scroll-mt-24 py-14">
        <SectionHeading
          id="historia-title"
          icon={History}
          title="A franquia, seu criador e quem administra Star Wars"
          description="Os fatos institucionais abaixo vêm das histórias oficiais da Lucasfilm e da The Walt Disney Company. Criador, produtora, distribuidora e plataforma são papéis diferentes."
        />
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground md:text-lg">
            <p>
              <strong className="text-foreground">George Lucas</strong> é o criador de Star Wars e fundou a
              <strong className="text-foreground"> Lucasfilm em 1971</strong>. O primeiro filme, hoje identificado como
              <em> Episódio IV — Uma Nova Esperança</em>, estreou em <strong className="text-foreground">25 de maio de 1977</strong>.
              Para produzir seus efeitos e seu som, a companhia desenvolveu estruturas que se tornaram a Industrial Light &amp; Magic
              e a Skywalker Sound.
            </p>
            <p>
              Em <strong className="text-foreground">30 de outubro de 2012</strong>, a Disney anunciou a aquisição da Lucasfilm,
              incluindo suas operações. A Lucasfilm continua sendo o estúdio responsável pela gestão e produção da franquia, sob a
              The Walt Disney Company. Os catálogos oficiais identificam os direitos autorais com <strong className="text-foreground">Lucasfilm Ltd.</strong>
            </p>
            <p>
              Isso não significa que toda obra tenha uma única equipe ou empresa em todas as etapas. Séries e filmes têm diretores,
              criadores e produtores próprios; animações podem envolver estúdios parceiros; jogos e produtos podem ser licenciados.
              Por isso, cada cartão abaixo apresenta seus próprios créditos e sua fonte.
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-500/25 bg-gradient-to-br from-yellow-500/10 to-card p-6">
            <ShieldCheck className="mb-4 h-7 w-7 text-yellow-400" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold">Direitos e independência editorial</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              Star Wars e os elementos de sua franquia pertencem aos respectivos titulares de direitos. O VICIO&lt;CODE&gt; é um
              veículo editorial independente, sem vínculo ou endosso da Lucasfilm ou da Disney. As ilustrações autorais do site não
              são materiais promocionais oficiais.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <Sparkles className="mb-3 h-5 w-5 text-yellow-400" aria-hidden="true" />
            <h3 className="font-bold">Lucasfilm Animation</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Divisão responsável por produções animadas da companhia.</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <Clapperboard className="mb-3 h-5 w-5 text-yellow-400" aria-hidden="true" />
            <h3 className="font-bold">Industrial Light &amp; Magic</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Divisão de efeitos visuais criada em 1975 para viabilizar o primeiro Star Wars.</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <BookOpen className="mb-3 h-5 w-5 text-yellow-400" aria-hidden="true" />
            <h3 className="font-bold">Skywalker Sound</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Área de som e pós-produção sonora, originada na Sprocket Systems.</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <Building2 className="mb-3 h-5 w-5 text-yellow-400" aria-hidden="true" />
            <h3 className="font-bold">Lucasfilm Games</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Área dedicada ao entretenimento interativo e aos jogos licenciados.</p>
          </div>
        </div>
      </section>

      <section id="artigos" className="container scroll-mt-24 py-14">
        <SectionHeading
          id="artigos-title"
          icon={BookOpen}
          title="Artigos do Especial"
          description="Os guias publicados pelo VICIO<CODE> continuam aparecendo aqui automaticamente sempre que um novo artigo usa o prefixo star-wars-."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((post) => (
            <Link
              key={post.slug}
              to={`/post/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-yellow-500/50 hover:shadow-lg"
            >
              <div className="relative aspect-video shrink-0 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-yellow-400">{post.readTime} de leitura</p>
                <h3 className="mb-2 font-display text-lg font-bold leading-snug transition-colors group-hover:text-yellow-400">{post.title}</h3>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-yellow-400 transition-all group-hover:gap-2">
                  Ler artigo <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="filmes" className="scroll-mt-24 border-y border-yellow-500/15 bg-secondary/20 py-14">
        <div className="container">
          <SectionHeading
            id="filmes-title"
            icon={Film}
            title="Filmes e longas-metragens"
            description="Em ordem de estreia, com os nove episódios da Saga Skywalker, os filmes derivados e a animação para cinema. As datas seguem as fichas internacionais consultadas; divergências são sinalizadas no próprio cartão."
          />
          <h3 className="mb-5 font-display text-2xl font-bold text-yellow-300">Saga Skywalker</h3>
          <CatalogGrid items={skywalkerFilms} />

          <h3 className="mb-5 mt-12 font-display text-2xl font-bold text-yellow-300">Filmes derivados e animação para cinema</h3>
          <CatalogGrid items={standaloneFilms} />

          <h3 className="mb-5 mt-12 font-display text-2xl font-bold text-sky-300">Próximo lançamento confirmado</h3>
          <CatalogGrid items={upcomingFilms} />
        </div>
      </section>

      <section id="series" className="container scroll-mt-24 py-14">
        <SectionHeading
          id="series-title"
          icon={MonitorPlay}
          title="Séries live-action"
          description="As sete produções do índice oficial, com estreia original e quantidade já lançada. Uma temporada concluída não é apresentada como série cancelada ou finalizada sem um anúncio oficial."
        />
        <CatalogGrid items={liveActionSeries} />
      </section>

      <section id="animacoes" className="scroll-mt-24 border-y border-yellow-500/15 bg-secondary/20 py-14">
        <div className="container">
          <SectionHeading
            id="animacoes-title"
            icon={Clapperboard}
            title="Desenhos, animações, curtas e especiais"
            description="As produções são separadas por formato para não equiparar temporadas, volumes, curtas, especiais e coleções clássicas. Quando a fonte não confirma um dia ou uma contagem, o campo permanece explicado em vez de receber uma estimativa."
          />

          <h3 className="mb-5 font-display text-2xl font-bold text-yellow-300">Séries animadas</h3>
          <CatalogGrid items={mainAnimations} />

          <h3 className="mb-5 mt-12 font-display text-2xl font-bold text-yellow-300">Antologias, curtas e especiais</h3>
          <CatalogGrid items={anthologies} />

          <h3 className="mb-5 mt-12 font-display text-2xl font-bold text-yellow-300">LEGO Star Wars</h3>
          <CatalogGrid items={legoTitles} />

          <h3 className="mb-5 mt-12 font-display text-2xl font-bold text-yellow-300">Coleção clássica</h3>
          <CatalogGrid items={classicAnimations} />

          <p className="mt-8 max-w-4xl rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
            O Disney+ também reúne documentários, curtas compilatórios e conteúdos complementares. Eles não entram nas contagens
            deste painel. A disponibilidade varia por país e pode mudar; consulte o catálogo brasileiro do serviço antes de assistir.
          </p>
        </div>
      </section>

      <section className="container pb-14">
        <div className="mb-6 flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-yellow-400" aria-hidden="true" />
          <h2 className="font-display text-3xl font-bold">Por onde começar</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-2 font-bold">Quer entender a história?</h3>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              Comece pelo guia de A Guerra dos Clones: política da República, Jedi e Sith, clones, droides e os planetas da guerra.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-2 font-bold">Quer jogar?</h3>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              Veja o guia de Star Wars Outlaws: preços das edições em reais, requisitos de PC e se vale a pena comprar.
            </p>
          </div>
        </div>
      </section>

      <div className="container max-w-5xl">
        <p className="mb-5 text-sm text-muted-foreground">
          Verificação editorial realizada em dezembro de 2026. Cada título também possui um link direto para sua ficha ou anúncio oficial.
        </p>
        <ArticleSources sources={portalSources} category="geek" injectSchema={false} />
      </div>

      <section className="container max-w-4xl py-16">
        <CommentSection
          postId="star-wars-portal"
          postTitle="Portal Star Wars — filmes, séries e animações"
          category="geek"
        />
      </section>
      <AuthorBio category="geek" variant="full" />
    </div>
  );
};

export default StarWarsPortal;
