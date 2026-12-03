import { useEffect } from "react";
import { Link } from "react-router-dom";
import { trackArticleRead } from "@/hooks/useReadingHistory";
import BackNavigation from "@/components/BackNavigation";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import AuthorBio from "@/components/AuthorBio";
import EditorialTake from "@/components/EditorialTake";
import ArticleSources from "@/components/ArticleSources";
import CategoryBadge from "@/components/CategoryBadge";
import CommentSection from "@/components/CommentSection";
import RelatedPosts from "@/components/RelatedPosts";
import { AdLeaderboard, AdInArticle } from "@/components/AdSense";
import { Clock, User, Calendar, Tv, Users, Star, HelpCircle, Mic, Sparkles, Swords, BookOpen, TrendingUp } from "lucide-react";
import heroImg from "@/assets/por-voce-pursuit-of-jade-guia-2026.webp";

const SLUG = "por-voce-pursuit-of-jade-netflix-elenco-dublagem-2026";
const TITLE = "Por Você (Netflix): História, Elenco, Dublagem e a Evolução de Fan Changyu";

const FICHA = [
  ["Título no Brasil", "Por Você"],
  ["Título internacional", "Pursuit of Jade"],
  ["Título original", "逐玉 (Zhú Yù), \"Em busca do jade\""],
  ["País e idioma", "China, mandarim"],
  ["Gênero", "Drama histórico, romance, guerra e intriga política"],
  ["Episódios", "40, de 45 a 55 minutos cada"],
  ["Estreia", "6 de março de 2026 (Tencent Video, iQIYI e Netflix, ao mesmo tempo)"],
  ["Último episódio", "26 de março de 2026"],
  ["Direção", "Zeng Qingjie"],
  ["Roteiro", "Zou Yue, Jin Zi e Zeng Zhen"],
  ["Obra original", "Web novel Zhu Yu, de Tuan Zi Lai Xi"],
  ["Gravação", "Hengdian World Studios, China"],
  ["Classificação no Brasil", "14 anos"],
];

const PRINCIPAIS = [
  { nome: "Fan Changyu", ator: "Tian Xiwei", texto: "Órfã que sustenta a irmã caçula trabalhando como açougueira em Lin'an. Forte, direta e teimosa, é chamada de \"pé-frio\" pela vila. Para não perder a casa da família, propõe um casamento em que o marido vai morar com ela." },
  { nome: "Xie Zheng / Yan Zheng", ator: "Zhang Linghe", texto: "Encontrado quase morto na neve, diz ser um refugiado chamado Yan Zheng. Na verdade é o Marquês de Wu'an, general famoso dado como morto, que esconde a identidade enquanto investiga o massacre da própria família." },
  { nome: "Yu Qianqian", ator: "Snow Kong (Kong Xueer)", texto: "Dona do restaurante Yixiang e mãe de Yu Bao'er. Esperta e independente, guarda um segredo sobre a origem do filho." },
];

const APOIO = [
  ["Deng Kai", "Qi Min / Sui Yuanhuai, primogênito do príncipe rebelde Changxin"],
  ["Ren Hao", "Li Huaian, neto do Grão-Tutor Li, que se interessa por Changyu"],
  ["Li Qing", "Gongsun Yin, estrategista do exército de Yanzhou e melhor amigo de Xie Zheng"],
  ["Yu Zhongli", "Qi Shu, a Grã-Princesa, que trabalha como médica do exército"],
  ["Wu Jiajun", "Yu Bao'er, filho de Yu Qianqian"],
  ["Zhu Zanjin / He Changxi", "Song Yan, o ex-noivo de Changyu"],
  ["Zhao Yiqiao", "Fan Changyu criança"],
  ["Zhou Yige", "Xie Zheng adolescente"],
];

const FASES = [
  { n: "1", t: "A órfã que a vila chama de pé-frio", d: "Nos primeiros episódios, Changyu acabou de perder os pais, mortos por bandidos, e cuida da irmã doente, Changning. A família do noivo, o letrado Song Yan, rompe o compromisso dizendo que ela dá azar. Ela não chora em público: exige de volta o dinheiro que os pais emprestaram aos Song antes de devolver a carta de noivado. Já ali a série mostra a base da personagem: orgulho, senso de justiça e nenhuma paciência para humilhação." },
  { n: "2", t: "A chefe de família que negocia", d: "Quando o tio aparece com cobradores para tomar a casa e pagar dívidas de jogo, Changyu reabre o açougue dos pais e enfrenta os bandidos com as próprias mãos. A lei, porém, diz que a casa vai para o parente homem mais próximo. Ela entende que força não basta e passa a usar as regras a seu favor. É a primeira grande virada: a jovem que resolvia tudo na faca começa a pensar como estrategista." },
  { n: "3", t: "A parceira no casamento de fachada", d: "O casamento matrilocal com Yan Zheng é ideia prática, não romântica. Na cerimônia, quando o ritual manda o marido obedecer à chefe da casa, ela sussurra que as decisões serão tomadas juntos. Esse detalhe resume a fase: Changyu aprende a confiar, a dividir o peso e a aceitar ajuda sem perder a autoridade. Com Yan Zheng, ela também aprende a ler, a argumentar em tribunal e a desconfiar do que parece simples." },
  { n: "4", t: "A mulher que vai para a guerra", d: "Quando o conflito do reino separa o casal, Changyu não espera notícias em casa. Leva suas facas, sua força e tudo o que aprendeu para o front, e passa a ser vista pelos soldados pela coragem, não pelo marido. A personagem que começou defendendo uma casa termina defendendo muito mais gente. Sem entregar o desfecho, dá para dizer que o arco dela é o de uma pessoa comum que conquista lugar num mundo de nobres e generais." },
];

const MOTIVOS = [
  { t: "Uma heroína fora do padrão", d: "Changyu é açougueira, fala alto, come bem e resolve briga na força. Ela salva o protagonista no primeiro episódio e, muitas vezes, é quem o protege. Para quem cansou das mocinhas frágeis dos dramas de época, é um sopro de ar fresco." },
  { t: "Romance que cresce devagar", d: "O casamento começa como contrato. A confiança surge em pequenos gestos, como a presilha de prata da mãe dela, que ela penhora para pagar os remédios dele e que ele recompra em segredo. A química vem do convívio, não de paixão à primeira vista." },
  { t: "Três séries em uma", d: "A primeira parte é quase uma comédia de vila, com fofoca, vizinhos e cobradores. Depois a trama vira investigação política e, por fim, drama de guerra. A mudança de tom mantém os 40 episódios interessantes." },
  { t: "Zhang Linghe no papel duplo", d: "O ator alterna o marido frágil que engana a vila e o general frio que comanda soldados. Os fãs elogiam a forma como ele muda de postura e de olhar entre as duas faces do personagem." },
  { t: "Produção de superprodução", d: "Gravada nos estúdios de Hengdian, a série tem neve, batalhas, exércitos e figurinos detalhados. Foi coproduzida por Tencent Video e iQIYI, duas das maiores plataformas da China, algo raro." },
  { t: "Fenômeno mundial", d: "Estreou no 6º lugar do Top 10 global da Netflix entre séries de língua não inglesa, ficou semanas no top 5 e entrou no Top 10 brasileiro uma semana após a estreia." },
];

const FAQ = [
  { q: "Por Você é dublada em português?", a: "No lançamento, a série chegou à Netflix Brasil com áudio original em mandarim e legendas em português, sem dublagem anunciada. Confira em Áudio e legendas no próprio título, porque a Netflix pode acrescentar dublagens depois." },
  { q: "Quantos episódios tem Por Você?", a: "São 40 episódios de 45 a 55 minutos. A série está completa desde 26 de março de 2026." },
  { q: "Por Você é baseada em livro?", a: "Sim. Adapta a web novel chinesa Zhu Yu, da autora Tuan Zi Lai Xi." },
  { q: "Quem são os protagonistas?", a: "Tian Xiwei interpreta Fan Changyu e Zhang Linghe interpreta Xie Zheng, que se apresenta como Yan Zheng." },
  { q: "Por Você é a mesma novela da Globo?", a: "Não. A novela Por Você da TV Globo, com Sheron Menezzes, é outra produção. A série da Netflix é chinesa e se chama Pursuit of Jade no exterior." },
  { q: "Vai ter 2ª temporada?", a: "Até 3 de dezembro de 2026 não houve anúncio oficial. A primeira temporada fecha a história principal do livro." },
];

const PorVocePursuitOfJadeGuia2026 = () => {
  useEffect(() => {
    trackArticleRead(SLUG, TITLE, "geek");
  }, []);

  return (
    <article className="container py-8 max-w-4xl mx-auto">
      <BackNavigation category="geek" />

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category="geek" size="lg" />
          <span className="text-xs bg-geek/10 text-geek border border-geek/30 px-2 py-1 rounded-full font-bold">📺 Série · C-drama</span>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-bold mt-4 mb-4">{TITLE}</h1>
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-2"><User className="h-4 w-4" />VICIO&lt;CODE&gt;</span>
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />3 de Dezembro, 2026</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4" />15 min de leitura</span>
        </div>
        <ShareWhatsApp />
        <AuthorBio category="geek" publishedAt="3 de Dezembro, 2026" />
      </header>

      <figure className="mb-8">
        <div className="relative rounded-2xl overflow-hidden aspect-video">
          <img fetchPriority="high" loading="eager" decoding="async" src={heroImg} width={1600} height={900}
            alt="Ilustração de um casal em armaduras chinesas de época com espadas numa noite de batalha com neve e, ao lado, uma jovem de roupa simples abraçada por um guerreiro entre lanternas e galhos com frutos vermelhos"
            className="w-full h-full object-cover" />
        </div>
        <figcaption className="text-xs text-muted-foreground mt-2">
          Ilustração editorial criada para este artigo, inspirada no clima da série. Não é imagem oficial de Por Você.
        </figcaption>
      </figure>

      <div className="prose prose-invert max-w-none">
        <p className="lead text-lg md:text-xl text-muted-foreground">
          Uma açougueira órfã, um general escondido sob outro nome e um casamento de fachada para salvar uma casa.
          <strong> Por Você</strong>, chamada lá fora de <em>Pursuit of Jade</em>, foi um dos maiores fenômenos chineses de 2026
          na Netflix. Neste guia você encontra a história sem spoilers, o elenco, a situação da dublagem, a ficha técnica, o
          sucesso da série e, principalmente, como a protagonista Fan Changyu se transforma ao longo dos 40 episódios.
        </p>

        <h2 className="flex items-center gap-2"><Tv className="h-6 w-6 text-geek" />O que é Por Você?</h2>
        <p>
          É um drama chinês de época de 2026. O título original é <em>逐玉</em>, ou <em>Zhú Yù</em>, algo como "em busca do
          jade". Nos créditos internacionais ela aparece como <em>Pursuit of Jade</em> e, no Brasil, como <strong>Por Você</strong>.
          Não confunda com a novela da TV Globo de mesmo nome, que estreou em agosto de 2026 e não tem nenhuma relação com ela.
        </p>
        <p>
          A estreia foi em <strong>6 de março de 2026</strong>, ao mesmo tempo na Tencent Video e na iQIYI, as duas maiores
          plataformas de streaming da China, e na Netflix para o resto do mundo. Ver duas plataformas rivais coproduzindo e
          exibindo juntas a mesma série é raro, e mostra o tamanho da aposta. Os episódios saíram em ritmo diário e o último foi
          ao ar em <strong>26 de março</strong>.
        </p>
        <p>
          A direção é de <strong>Zeng Qingjie</strong>, e o roteiro, de Zou Yue, Jin Zi e Zeng Zhen, adapta a web novel
          <em> Zhu Yu</em>, de <strong>Tuan Zi Lai Xi</strong>. Web novels são romances publicados em capítulos na internet, e
          boa parte dos dramas chineses de maior sucesso dos últimos anos nasceu desse formato.
        </p>
      </div>

      <div className="not-prose overflow-x-auto my-6 rounded-xl border border-geek/30">
        <table className="w-full text-sm">
          <thead className="bg-geek/10 text-geek">
            <tr><th className="p-3 text-left" colSpan={2}>Ficha técnica</th></tr>
          </thead>
          <tbody>
            {FICHA.map(([k, v]) => (
              <tr key={k} className="border-t border-border">
                <td className="p-3 font-bold whitespace-nowrap">{k}</td><td className="p-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="prose prose-invert max-w-none">
        <h2 className="flex items-center gap-2"><BookOpen className="h-6 w-6 text-geek" />A história (sem spoilers)</h2>
        <p>
          <strong>Fan Changyu</strong> vive na cidade de Lin'an com a irmã caçula, Changning, que tem a saúde frágil. Os pais
          das duas foram mortos por bandidos, e Changyu passou a abater porcos para pagar as contas e os remédios. Para piorar,
          a vila a chama de pé-frio, e a família do noivo usa essa fama como desculpa para desfazer o compromisso.
        </p>
        <p>
          Numa noite de nevasca, voltando de um trabalho fora da cidade, ela encontra um rapaz quase morto na neve. Achando que
          ele foi atacado por bandidos, carrega o desconhecido nas costas até em casa. Quando acorda, ele diz se chamar
          <strong> Yan Zheng</strong>, um refugiado sem família. Para pagar os remédios dele, Changyu penhora a presilha de prata
          que era da mãe, um objeto que vai ganhar muito peso na história.
        </p>
        <p>
          O que ela não sabe é que Yan Zheng é <strong>Xie Zheng</strong>, o Marquês de Wu'an, um general famoso dado como morto
          em batalha. Ele carrega uma dívida de sangue de quase duas décadas: o massacre da própria família. Esconder-se numa vila
          pequena, com um nome falso e a aparência de um marido frágil, é a melhor forma de investigar quem está por trás disso.
        </p>
        <p>
          Quando o tio de Changyu chega com cobradores para tomar a casa da família e pagar dívidas de jogo, a lei não ajuda: sem
          pai, a escritura vai para o parente homem mais próximo. Os vizinhos dão a ideia de um <strong>casamento matrilocal</strong>,
          em que o marido vai morar com a família da esposa. Yan Zheng, que está ali mesmo e deve a vida a ela, é o candidato
          perfeito. Os dois fecham o acordo, cada um com seus próprios motivos.
        </p>
        <p>
          A partir daí, a série mistura três coisas. A comédia da vida na vila, com vizinhos curiosos e parentes gananciosos. A
          intriga política, quando o passado de Xie Zheng começa a alcançá-lo. E a guerra, que acaba separando o casal e leva os
          dois para o campo de batalha, cada um à sua maneira.
        </p>
      </div>

      <AdLeaderboard />

      <div className="prose prose-invert max-w-none">
        <h2 className="flex items-center gap-2"><Swords className="h-6 w-6 text-geek" />A construção e a evolução de Fan Changyu</h2>
        <p>
          O que torna <strong>Por Você</strong> especial é a forma como a protagonista cresce. Changyu não muda de personalidade
          de uma hora para outra: ela continua a mesma mulher franca e forte do primeiro episódio, mas aprende a usar essa força
          de jeitos cada vez mais inteligentes. Dá para dividir esse caminho em quatro fases, sem estragar as surpresas.
        </p>
      </div>

      <div className="not-prose my-6 space-y-4">
        {FASES.map((f) => (
          <div key={f.n} className="rounded-2xl border border-geek/40 bg-gradient-to-br from-geek/15 via-card/60 to-card/30 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-geek mb-1">Fase {f.n}</p>
            <h3 className="font-display text-xl font-bold text-geek mb-3">{f.t}</h3>
            <p className="text-sm leading-relaxed text-foreground/90">{f.d}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <p>
          Repare em como a série constrói essa evolução com detalhes. No começo, Changyu conta cada moeda e decide tudo sozinha.
          Aos poucos, ela passa a dividir decisões, a pedir conselho e a ouvir antes de agir. Ao mesmo tempo, quem está em volta
          também muda o jeito de olhar para ela: a vila que a chamava de pé-frio começa a respeitá-la, e o marido que fingia
          fragilidade descobre que a esposa é muito mais forte do que imaginava.
        </p>
        <p>
          Outro ponto importante é que a força dela nunca vira caricatura. A série deixa Changyu ter medo, errar, sentir ciúme e
          sofrer com a distância. É justamente por isso que as vitórias dela emocionam: o público acompanha cada passo da jovem do
          açougue até o lugar que ela conquista no fim. A frase "eu mato porcos e cuido de você", que virou meme entre os fãs
          brasileiros, resume bem a personagem: amor demonstrado em atitude, não em palavras bonitas.
        </p>
        <p>
          Tian Xiwei sustenta esse arco com uma atuação física e cheia de humor nos primeiros episódios, e mais contida e firme na
          fase da guerra. A diferença de postura entre a Changyu da vila e a Changyu do acampamento militar é um dos detalhes que
          mais aparecem nas críticas e nos comentários do público.
        </p>

        <h2 className="flex items-center gap-2"><Users className="h-6 w-6 text-geek" />Elenco principal</h2>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-3 my-6">
        {PRINCIPAIS.map((p) => (
          <div key={p.nome} className="rounded-xl border border-geek/30 bg-card/60 p-5">
            <h3 className="font-display text-lg font-bold text-geek">{p.nome}</h3>
            <p className="text-xs text-muted-foreground mb-2">Interpretado(a) por {p.ator}</p>
            <p className="text-sm leading-relaxed text-foreground/90">{p.texto}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <p>
          <strong>Zhang Linghe</strong> é um dos atores mais populares dos dramas chineses atuais, e muita gente chegou à série
          por causa dele. <strong>Tian Xiwei</strong>, por sua vez, ficou conhecida por séries como <em>New Life Begins</em> e,
          meses depois de Por Você, voltou ao Top 10 da Netflix com <Link to="/post/a-noiva-da-presilha-dourada-netflix-elenco-dublagem-2026">A Noiva da Presilha Dourada</Link>,
          em que faz duas personagens. <strong>Snow Kong</strong> e <strong>Deng Kai</strong> formam o casal secundário, com uma
          história própria de segredos e poder.
        </p>
        <h3>Elenco de apoio</h3>
      </div>

      <div className="not-prose overflow-x-auto my-6 rounded-xl border border-geek/30">
        <table className="w-full text-sm">
          <thead className="bg-geek/10 text-geek">
            <tr><th className="p-3 text-left">Ator / atriz</th><th className="p-3 text-left">Personagem</th></tr>
          </thead>
          <tbody>
            {APOIO.map(([a, p]) => (
              <tr key={a} className="border-t border-border">
                <td className="p-3 font-bold whitespace-nowrap">{a}</td><td className="p-3">{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="prose prose-invert max-w-none">
        <p>
          Também vale prestar atenção na Cavalaria de Manto Vermelho, a tropa de elite que serve ao Marquês de Wu'an. De uniforme
          carmesim, esses soldados cuidam das missões militares, da espionagem e da segurança do general, e ganham espaço quando a
          história deixa a vila e vai para o front.
        </p>

        <h2 className="flex items-center gap-2"><Mic className="h-6 w-6 text-geek" />Tem dublagem? Onde assistir</h2>
        <p>
          <strong>Por Você</strong> está na <strong>Netflix</strong>, com os 40 episódios completos. No lançamento, a série chegou
          ao Brasil com áudio original em mandarim e <strong>legendas em português</strong>, sem dublagem anunciada. Sites
          especializados em doramas chegaram a comentar que ela entrou no Top 10 brasileiro mesmo sem ser dublada.
        </p>
        <p>
          Não encontramos confirmação oficial de dublagem em português até a data deste artigo, nem nomes de estúdio ou de
          dubladores. A Netflix às vezes acrescenta dublagens depois da estreia, então o caminho mais seguro é abrir o título no
          aplicativo e conferir em <strong>Áudio e legendas</strong>. Na China, a série também está na Tencent Video e na iQIYI.
        </p>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-3 my-6">
        {[
          ["40", "episódios completos"],
          ["6º", "lugar de estreia no Top 10 global"],
          ["14+", "classificação no Brasil"],
        ].map(([n, l]) => (
          <div key={l} className="rounded-xl border border-geek/30 bg-geek/5 p-5 text-center">
            <p className="font-display text-3xl font-bold text-geek">{n}</p>
            <p className="text-sm text-muted-foreground mt-1">{l}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <AdInArticle />

        <h2 className="flex items-center gap-2"><TrendingUp className="h-6 w-6 text-geek" />O sucesso e os bastidores</h2>
        <p>
          Na China, a série bateu recordes de popularidade na primeira semana, com índices de audiência acima de 31 mil pontos na
          Tencent e 10 mil na iQIYI, números de grandes sucessos dessas plataformas. Antes da estreia, já passava de 7 milhões de
          reservas, quando o público marca que quer ser avisado do lançamento.
        </p>
        <p>
          Na Netflix, estreou em <strong>6º lugar no ranking global de séries de língua não inglesa</strong> e ficou no top 5
          durante semanas, de março até o começo da primavera no hemisfério norte. No Brasil, chegou ao Top 10 uma semana depois
          da estreia, um feito raro para um drama chinês, conquistado quase só no boca a boca e nas redes sociais.
        </p>
        <p>
          A trilha sonora também ajudou. A música do cantor JJ Lin para a série viralizou no TikTok e se tornou trilha de vídeos
          de fãs com cenas do casal. A produção, gravada nos estúdios de Hengdian, tem cenas de neve, acampamentos militares e
          batalhas com centenas de figurantes, além de figurinos que diferenciam bem a vida simples da vila e o luxo da corte.
        </p>

        <h2 className="flex items-center gap-2"><Star className="h-6 w-6 text-geek" />Por que vale a pena assistir</h2>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-2 my-6">
        {MOTIVOS.map((m) => (
          <div key={m.t} className="rounded-xl border border-geek/30 bg-gradient-to-br from-geek/10 to-card/50 p-5">
            <h3 className="font-display text-lg font-bold text-geek mb-2">{m.t}</h3>
            <p className="text-sm leading-relaxed text-foreground/90">{m.d}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <h2>Para quem é (e para quem não é)</h2>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-2 my-6">
        <div className="rounded-xl border border-geek/30 bg-geek/5 p-5">
          <h3 className="font-bold text-geek mb-2">✅ Você vai gostar se...</h3>
          <ul className="text-sm space-y-2 text-foreground/90 list-disc pl-4">
            <li>Gosta de protagonistas fortes, que salvam em vez de serem salvas.</li>
            <li>Curte romance de casamento por contrato que vira amor de verdade.</li>
            <li>Quer intriga política, identidades secretas e batalhas.</li>
            <li>Gosta de humor no começo e emoção no fim.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <h3 className="font-bold text-geek mb-2">⚠️ Talvez não seja para você se...</h3>
          <ul className="text-sm space-y-2 text-foreground/90 list-disc pl-4">
            <li>Não gosta de séries longas: são 40 episódios.</li>
            <li>Só assiste com dublagem.</li>
            <li>Prefere histórias sem violência de guerra.</li>
          </ul>
        </div>
      </div>

      <div className="prose prose-invert max-w-none">
        <h2>Dicas para assistir</h2>
        <ul>
          <li><strong>Guarde os dois nomes:</strong> Yan Zheng e Xie Zheng são a mesma pessoa. A série mostra isso logo no primeiro episódio, então não é spoiler.</li>
          <li><strong>Não desista nos primeiros episódios:</strong> o começo é mais leve e cômico, e a trama política esquenta aos poucos.</li>
          <li><strong>Preste atenção na presilha:</strong> a presilha de prata da mãe de Changyu volta várias vezes e tem peso emocional na história.</li>
          <li><strong>Fuja dos spoilers:</strong> as redes estão cheias de cortes da fase da guerra. Se ainda não terminou, evite buscar o nome da série.</li>
        </ul>

        <h2 className="flex items-center gap-2"><Sparkles className="h-6 w-6 text-geek" />Vai ter 2ª temporada?</h2>
        <p>
          Até 3 de dezembro de 2026, nem a Netflix nem as plataformas chinesas anunciaram uma segunda temporada. A primeira cobre a
          história principal do livro, como costuma acontecer com dramas adaptados de web novels. Se houver novidade, este artigo
          será atualizado.
        </p>

        <h2 className="flex items-center gap-2"><HelpCircle className="h-6 w-6 text-geek" />Perguntas frequentes</h2>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-2 my-6">
        {FAQ.map((f) => (
          <div key={f.q} className="rounded-xl border border-geek/30 bg-geek/5 p-5">
            <h3 className="font-bold text-geek mb-2">{f.q}</h3>
            <p className="text-sm text-foreground/90 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <p>
          Resumindo: <strong>Por Você</strong> parte de um clichê conhecido, o casamento por conveniência, e o transforma em uma
          história de 40 episódios sobre sobrevivência, vingança, guerra e amor. No centro de tudo está Fan Changyu, uma das
          protagonistas mais marcantes dos dramas chineses recentes.
        </p>
      </div>

      <EditorialTake category="geek">
        <p>
          O que me prendeu em Por Você foi a Fan Changyu. É raro ver uma protagonista de drama de época que carrega o mocinho nas
          costas, literalmente, logo no primeiro episódio, e continua firme até o fim sem virar uma super-heroína sem defeitos.
        </p>
        <p>
          Gostei muito de como a série deixa ela crescer. A Changyu do açougue e a Changyu da guerra são a mesma pessoa, só que
          mais experiente. Ela aprende a ouvir, a planejar e a confiar, sem perder aquele jeito direto que faz a gente rir.
        </p>
        <p>
          Meu conselho: dê pelo menos cinco episódios para a série. O começo é leve, mas quando a trama política e a guerra
          entram, fica difícil parar.
        </p>
      </EditorialTake>

      <ArticleSources
        category="geek"
        sources={[
          { title: "Pursuit of Jade", url: "https://en.wikipedia.org/wiki/Pursuit_of_Jade", publisher: "Wikipedia", accessedAt: "Dezembro 2026" },
          { title: "Por Você: nova série chinesa da Netflix mistura romance, guerra e casamento falso", url: "https://observatoriodocinema.com.br/indicacoes/por-voce-nova-serie-chinesa-da-netflix-mistura-romance-guerra-e-casamento-falso/", publisher: "Observatório do Cinema", accessedAt: "Dezembro 2026" },
          { title: "Na Netflix, romance chinês mistura hierarquia, desejo e lealdade", url: "https://www.revistabula.com/161384-na-netflix-romance-chines-mistura-hierarquia-desejo-e-lealdade-sem-perder-o-pulso-emocional/", publisher: "Revista Bula", accessedAt: "Dezembro 2026" },
          { title: "Por Você (Pursuit of Jade)", url: "https://odorama.com.br/por-voce-pursuit-of-jade/", publisher: "Odorama", accessedAt: "Dezembro 2026" },
          { title: "Por Você vale a pena? Crítica do drama com Zhang Linghe", url: "https://papodedorama.com.br/por-voce-dorama-epico-viciante-netflix/", publisher: "Papo de Dorama", accessedAt: "Dezembro 2026" },
          { title: "Por Você: resumo dos episódios 1 a 10", url: "https://papodedorama.com.br/por-voce-netflix-recapitulacao-episodios/", publisher: "Papo de Dorama", accessedAt: "Dezembro 2026" },
          { title: "Pursuit of Jade no Top 10 da Netflix", url: "https://www.portaldejade.com.br/post/pursuit-of-jade-top-10-netflix-brasil-recorde", publisher: "Portal de Jade", accessedAt: "Dezembro 2026" },
          { title: "Por Você, com Zhang Ling He e Tian Xi Wei, bate recordes em sua estreia", url: "https://koreanmagazine.com.br/por-voce-bate-recordes-em-sua-estreia/", publisher: "Korean Magazine", accessedAt: "Dezembro 2026" },
        ]}
      />

      <RelatedPosts currentSlug={SLUG} />
      <CommentSection postId={SLUG} postTitle={TITLE} category="geek" />
    </article>
  );
};

export default PorVocePursuitOfJadeGuia2026;
