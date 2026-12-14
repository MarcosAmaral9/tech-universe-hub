import { Link } from "react-router-dom";
import DynamicSEO from "@/components/DynamicSEO";
import BackNavigation from "@/components/BackNavigation";
import AuthorBio from "@/components/AuthorBio";
import { ChevronRight } from "lucide-react";
import { blogPosts } from "@/data/posts";
import heroImg from "@/assets/star-wars-guerra-dos-clones-guia-2026.webp";

/** Portal Star Wars — lista automaticamente todo post com slug "star-wars-". */
const StarWarsPortal = () => {
  const articles = blogPosts
    .filter((p) => p.slug.startsWith("star-wars-"))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  return (
    <div className="min-h-screen">
      <DynamicSEO />
      <BackNavigation category="geek" />

      <section className="relative h-[60vh] md:h-[420px] overflow-hidden">
        <img
          fetchpriority="high"
          src={heroImg}
          alt="Ilustração original de cavaleiros com espadas de energia diante de um exército de armaduras brancas"
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="container relative h-full flex flex-col justify-end pb-12">
          <span className="text-yellow-400 text-sm font-bold tracking-[0.2em] uppercase mb-2">
            Especial · Séries e Games
          </span>
          <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-4">Star Wars</h1>
          <p className="text-xl text-white/80 max-w-2xl">
            Guias completos da galáxia muito, muito distante — séries animadas, jogos, facções, planetas e onde assistir ou jogar.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <span className="text-xs bg-secondary text-muted-foreground px-3 py-1.5 rounded-full">Lucasfilm</span>
            <span className="text-xs bg-secondary text-muted-foreground px-3 py-1.5 rounded-full">Disney+</span>
            <span className="text-xs bg-secondary text-muted-foreground px-3 py-1.5 rounded-full">
              {articles.length} {articles.length === 1 ? "artigo" : "artigos"}
            </span>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <h2 className="font-display text-3xl font-bold mb-8">Artigos do Especial</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((post) => (
            <Link
              key={post.slug}
              to={`/post/${post.slug}`}
              className="group bg-card rounded-xl border border-border overflow-hidden hover:border-yellow-500/50 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden shrink-0">
                <img
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex flex-col flex-1">
                <p className="text-xs text-yellow-400 font-bold uppercase tracking-wide mb-1">{post.readTime} de leitura</p>
                <h3 className="font-display text-lg font-bold leading-snug mb-2 group-hover:text-yellow-400 transition-colors">
                  {post.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed flex-1">{post.excerpt}</p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-yellow-400 group-hover:gap-2 transition-all">
                  Ler artigo <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container py-8 pb-16">
        <h2 className="font-display text-3xl font-bold mb-6">Por onde começar</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="font-bold mb-2">Quer entender a história?</p>
            <p className="text-muted-foreground text-sm">
              Comece pelo guia de A Guerra dos Clones: política da República, Jedi e Sith, clones, droides e os planetas da guerra.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <p className="font-bold mb-2">Quer jogar?</p>
            <p className="text-muted-foreground text-sm">
              Veja o guia de Star Wars Outlaws: preços das edições em reais, requisitos de PC e se vale a pena comprar.
            </p>
          </div>
        </div>
      </section>
      <AuthorBio category="geek" variant="full" />
    </div>
  );
};

export default StarWarsPortal;
