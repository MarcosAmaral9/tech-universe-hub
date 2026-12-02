import { useEffect } from "react";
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
import { Clock, User, Calendar, Tv, Users, Star, HelpCircle, Mic, Sparkles, Crown, Swords, BookOpen } from "lucide-react";
import heroImg from "@/assets/a-noiva-da-presilha-dourada-guia-2026.webp";

const SLUG = "a-noiva-da-presilha-dourada-netflix-elenco-dublagem-2026";
const TITLE = "A Noiva da Presilha Dourada (Netflix): História, Elenco, Dublagem e Por Que Vale a Pena Assistir";

const FICHA = [
  ["Título no Brasil", "A Noiva da Presilha Dourada"],
  ["Título internacional", "Where the Mask Ends"],
  ["Título original", "嫁金钗 (Jià Jīn Chāi), \"Casamento da Presilha Dourada\""],
  ["País e idioma", "China, mandarim"],
  ["Gênero", "Drama de época, romance e intriga política"],
  ["Episódios", "30, de 45 a 55 minutos cada (pouco mais de 25 horas no total)"],
  ["Estreia", "16 de outubro de 2026 (CCTV-8, Youku e Netflix)"],
  ["Último episódio", "3 de novembro de 2026"],
  ["Direção", "Yang Long"],
  ["Roteiro", "Zhou Mo"],
  ["Obra original", "Web novel Jia Jin Chai, de Xiao Jia Ren"],
  ["Figurino", "Fang Si Zhe"],
  ["Classificação na Netflix Brasil", "16 anos"],
  ["Áudio", "Original em mandarim e dublagem em português"],
];

const PRINCIPAIS = [
  { nome: "A-Chou / falsa Wei Rao", ator: "Tian Xiwei", texto: "Uma jovem pobre que recolhe os dejetos da cidade à noite e é tratada como ninguém. Por ser idêntica à herdeira Wei Rao, é empurrada para um casamento no lugar dela. Sem poder, sem família influente e sem margem de erro, ela sobrevive com inteligência, sangue-frio e muita estratégia." },
  { nome: "Wei Rao verdadeira / Jun Dai", ator: "Tian Xiwei", texto: "A herdeira nobre que, com medo de ficar viúva, arranja uma substituta e passa a viver sob o nome de Jun Dai. Quando percebe que perdeu a vida que tinha, começa a tramar para recuperá-la. A mesma atriz faz as duas, e a diferença entre elas está no olhar, na postura e na voz." },
  { nome: "Lu Zhuo", ator: "Yan An", texto: "Herdeiro do Duque Ying, ferido em batalha e à beira da morte. O casamento é antecipado para lhe trazer sorte. Quando ele acorda, desconfia da nova esposa, acha que ela é uma golpista calculista e passa a vigiá-la de perto." },
];

const APOIO = [
  ["Liu Xiaobei", "Qi Zhongkai, segundo filho do Marquês Pingxi"],
  ["Pan Junya", "Bi Tao, criada de Wei Rao"],
  ["Wang Yizhou", "Jie De, criado de Lu Zhuo"],
  ["Dai Gaozheng", "Han Liao, herdeiro do Marquês Xiting"],
  ["Wang Yinan", "Guo Yufeng, tia por casamento de Wei Rao"],
  ["Yang Qing", "Velha Senhora Wei, avó paterna de Wei Rao"],
  ["Kong Lin", "Duquesa Ying, avó de Lu Zhuo"],
  ["Cui Yi", "He Wanniang, mãe de Lu Zhuo"],
  ["Tien Niu", "Senhora Shou'an, avó materna de Wei Rao"],
  ["Mao Linlin", "Consorte Zhou Fu / Senhora Li"],
  ["Huang Haibing", "o Imperador"],
  ["Zhang Shuyan", "Senhora Qiao, mãe de A-Chou"],
];

const MOTIVOS = [
  { t: "Uma protagonista que pensa", d: "A-Chou não espera ser salva. Cada problema vira um plano, e cada armadilha que preparam para ela vira uma oportunidade. É o tipo de heroína que faz o público torcer e, ao mesmo tempo, tentar adivinhar o próximo movimento." },
  { t: "Atuação dupla de Tian Xiwei", d: "Interpretar duas mulheres com o mesmo rosto e personalidades opostas é difícil. A atriz diferencia A-Chou e Jun Dai em detalhes de postura, olhar e tom de voz, e o espectador sempre sabe quem está em cena." },
  { t: "Inimigos que viram aliados", d: "A relação entre A-Chou e Lu Zhuo começa na desconfiança total. A Netflix classifica a série como \"inimigos que viram amantes\", e a química do casal cresce devagar, no meio de testes, pactos e ciúmes." },
  { t: "Ritmo de reviravolta", d: "Os episódios terminam quase sempre com um gancho: um segredo revelado, uma traição dentro da família ou um plano que dá errado. Por isso tanta gente maratonou os 30 capítulos em poucos dias." },
  { t: "Produção caprichada", d: "Figurinos bordados, cenários com biombos pintados, janelas recortadas e iluminação de velas criam um visual que, segundo a crítica e os fãs, está entre os mais bonitos dos dramas de época recentes." },
  { t: "Dublada em português", d: "Ao contrário de muitos doramas que chegam só legendados, esta série tem dublagem em português na Netflix Brasil, o que facilita para quem nunca assistiu um drama chinês." },
];

const FAQ = [
  { q: "A Noiva da Presilha Dourada é dublada?", a: "Sim. Na Netflix Brasil a série tem áudio original em mandarim e dublagem em português, além de legendas." },
  { q: "Quantos episódios tem A Noiva da Presilha Dourada?", a: "São 30 episódios de 45 a 55 minutos, somando pouco mais de 25 horas. Todos já estão disponíveis; o último saiu em 3 de novembro de 2026." },
  { q: "A série é baseada em livro?", a: "Sim. É adaptada da web novel chinesa Jia Jin Chai, da autora Xiao Jia Ren." },
  { q: "Quem é a protagonista de A Noiva da Presilha Dourada?", a: "Tian Xiwei, que interpreta duas personagens: a humilde A-Chou e a herdeira Wei Rao. O protagonista masculino, Lu Zhuo, é vivido por Yan An." },
  { q: "Qual é o nome original da série?", a: "Em chinês é 嫁金钗 (Jià Jīn Chāi), e o título internacional na Netflix é Where the Mask Ends." },
  { q: "Vai ter 2ª temporada?", a: "Até 2 de dezembro de 2026 não houve anúncio oficial de segunda temporada. A história da primeira temporada fecha o arco principal da protagonista." },
  { q: "Qual a classificação indicativa?", a: "16 anos na Netflix Brasil, por causa de violência e temas adultos." },
];

const ANoivaDaPresilhaDouradaGuia2026 = () => {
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
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />2 de Dezembro, 2026</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4" />15 min de leitura</span>
        </div>
        <ShareWhatsApp />
        <AuthorBio category="geek" publishedAt="2 de Dezembro, 2026" />
      </header>

      <figure className="mb-8">
        <div className="relative rounded-2xl overflow-hidden aspect-video">
          <img fetchPriority="high" loading="eager" decoding="async" src={heroImg} width={1600} height={900}
            alt="Ilustração de uma nobre chinesa de hanfu verde e dourado com presilha dourada no cabelo diante de uma janela recortada em parede vinho, com um casal ao fundo num salão iluminado por velas e flores de lótus"
            className="w-full h-full object-cover" />
        </div>
        <figcaption className="text-xs text-muted-foreground mt-2">
          Ilustração editorial criada para este artigo, inspirada no clima da série. Não é imagem oficial de A Noiva da Presilha Dourada.
        </figcaption>
      </figure>

      <div className="prose prose-invert max-w-none">
        <p className="lead text-lg md:text-xl text-muted-foreground">
          Um noivo à beira da morte, uma noiva que não é quem diz ser e uma casa nobre onde qualquer deslize pode custar a vida.
          <strong> A Noiva da Presilha Dourada</strong> chegou à Netflix em outubro de 2026 sem muito alarde e, em poucos dias,
          virou um dos doramas mais comentados do Brasil. Neste guia completo você encontra a história sem spoilers, o elenco,
          a dublagem, a ficha técnica, os números de audiência e os motivos que fazem essa série chinesa valer cada episódio.
        </p>

        <h2 className="flex items-center gap-2"><Tv className="h-6 w-6 text-geek" />O que é A Noiva da Presilha Dourada?</h2>
        <p>
          É um drama chinês de época (o famoso c-drama) de 2026, chamado no original de <em>嫁金钗</em>, ou <em>Jià Jīn Chāi</em>,
          algo como "Casamento da Presilha Dourada". No exterior a Netflix usa o título <em>Where the Mask Ends</em>, que significa
          "onde a máscara termina", uma pista do tema central: identidades falsas e o preço de sustentá-las.
        </p>
        <p>
          A série estreou em <strong>16 de outubro de 2026</strong> ao mesmo tempo no canal CCTV-8 e na plataforma Youku, na
          China, e na Netflix para o resto do mundo. Foram quatro episódios no primeiro dia e novos capítulos quase todos os dias
          depois disso, até o final, em <strong>3 de novembro de 2026</strong>. Hoje os 30 episódios estão completos no catálogo.
        </p>
        <p>
          A direção é de <strong>Yang Long</strong> e o roteiro de <strong>Zhou Mo</strong>, que adaptou a web novel
          <em> Jia Jin Chai</em>, escrita por <strong>Xiao Jia Ren</strong>. Web novels são romances publicados em capítulos na
          internet, e muitas das maiores séries chinesas dos últimos anos nasceram desse formato.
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
          <strong>A-Chou</strong> passa as noites recolhendo os dejetos da cidade, um dos trabalhos mais desprezados da China
          imperial. Todo mundo a trata como se ela não existisse. Até o dia em que uma família nobre percebe algo impossível de
          ignorar: ela tem exatamente o mesmo rosto de <strong>Wei Rao</strong>, a filha da casa.
        </p>
        <p>
          Wei Rao está prometida a <strong>Lu Zhuo</strong>, herdeiro do Duque Ying. Só que Lu Zhuo voltou da guerra gravemente
          ferido e está acamado, sem previsão de acordar. Seguindo um costume antigo, as famílias antecipam o casamento, na
          esperança de que a união traga sorte e salve a vida do noivo. Wei Rao não tem a menor vontade de virar viúva aos
          vinte e poucos anos, e encontra uma saída: colocar A-Chou no seu lugar.
        </p>
        <p>
          Para A-Chou, a proposta parece a chance de um recomeço. Ela aceita, avisa a mãe para tomar cuidado com a família Wei e
          entra na mansão do duque usando o nome de outra mulher. A verdadeira herdeira, por sua vez, passa a viver como
          <strong> Jun Dai</strong>.
        </p>
        <p>
          O plano funciona até que acontece o que ninguém esperava: Lu Zhuo acorda. Recuperado, ele olha para a nova esposa e
          vê uma mulher esperta demais, cuidadosa demais e cheia de segredos. Convencido de que ela é uma golpista, ele decide
          vigiá-la de perto. Enquanto isso, Jun Dai percebe que perdeu tudo para uma plebeia e começa a tramar para eliminar a
          substituta e recuperar a própria vida.
        </p>
        <p>
          A partir daí a série vira um jogo de xadrez. Por trás da fachada tranquila da mansão existem disputas entre os ramos da
          família, criados que espionam, tias que querem herança e uma investigação de espionagem que envolve a corte. Em uma casa
          onde um erro significa a morte, A-Chou não pode se dar ao luxo de amar. Ela sobrevive com coragem e inteligência e, ao
          longo do caminho, começa a descobrir segredos sobre a própria origem.
        </p>
      </div>

      <AdLeaderboard />

      <div className="prose prose-invert max-w-none">
        <h2 className="flex items-center gap-2"><Crown className="h-6 w-6 text-geek" />A presilha, a corte e a ambientação</h2>
        <p>
          A presilha dourada do título não é só um enfeite. Na China imperial, os grampos e presilhas de cabelo das mulheres
          nobres eram feitos de ouro, jade e pedras e indicavam status, casamento e posição dentro da família. Usar a presilha
          de outra pessoa é, simbolicamente, vestir a vida dela, e é exatamente isso que A-Chou faz.
        </p>
        <p>
          A série se passa num reino imperial fictício, inspirado na estética das grandes dinastias chinesas. Quase toda a ação
          acontece dentro de mansões aristocráticas: pátios internos, salões com biombos pintados de pássaros e flores, janelas
          recortadas em formato de nuvem e jardins com lagos de lótus. O figurino, assinado por <strong>Fang Si Zhe</strong>,
          usa cores fortes para contar história: o verde e o dourado de quem tem poder, os tons apagados de quem vive na margem.
        </p>
        <p>
          Esse cenário fechado é proposital. Diferente de dramas de época com batalhas e viagens, aqui a guerra é doméstica. As
          armas são cartas, banquetes, convites, chás, testemunhas e boatos. Quem gosta de séries como <em>Bridgerton</em> pela
          etiqueta social, ou de <em>Game of Thrones</em> pelas intrigas, vai reconhecer a mesma tensão, só que com outro sotaque.
        </p>

        <h2 className="flex items-center gap-2"><Swords className="h-6 w-6 text-geek" />As estratégias da protagonista</h2>
        <p>
          O que realmente prende em <strong>A Noiva da Presilha Dourada</strong> é ver A-Chou trabalhar. Ela começa sem nada:
          não sabe as regras da nobreza, não tem aliados e tem um marido que espera o primeiro erro para desmascará-la. Mesmo
          assim, ela transforma cada ameaça em vantagem.
        </p>
        <p>
          Sem entrar em detalhes que estraguem a experiência, dá para dizer que os primeiros episódios já mostram o tipo de
          heroína que ela é. No terceiro capítulo, ela faz um sacrifício doloroso para ganhar a confiança de Lu Zhuo. No sexto,
          organiza um grande banquete de aniversário que conquista elogios de toda a família, enquanto o perigo cerca o pátio
          dela e o marido prepara um plano secreto com borboletas. Mais adiante, chega a transformar uma ordem imperial em uma
          humilhação pública para um rival. Os resumos oficiais dos episódios na Netflix descrevem justamente esse jogo de pactos,
          ciúmes e armadilhas.
        </p>
        <p>
          A graça é que ela nem sempre ganha. A série deixa A-Chou errar, sofrer consequências e precisar improvisar. Isso torna
          cada vitória mais satisfatória e cada traição mais dolorosa, porque o público sabe o quanto ela arriscou para chegar ali.
        </p>
      </div>

      <div className="not-prose my-8 rounded-2xl border border-geek/40 bg-gradient-to-br from-geek/15 via-card/60 to-card/30 p-6">
        <h3 className="font-display text-xl font-bold text-geek mb-3">🎭 Uma atriz, duas mulheres</h3>
        <p className="text-sm leading-relaxed text-foreground/90">
          Tian Xiwei interpreta A-Chou e a verdadeira Wei Rao (Jun Dai). Quando as duas dividem a cena, a diferença está nos
          detalhes: A-Chou observa antes de falar e se move com cuidado; Jun Dai fala de cima, com a segurança de quem nasceu com
          privilégios. É um dos grandes trunfos da série e um dos motivos mais citados pelos fãs nas avaliações.
        </p>
      </div>

      <div className="prose prose-invert max-w-none">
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
          <strong>Tian Xiwei</strong> já era conhecida do público da Netflix por <em>Por Você</em> e por <em>Guardiões da
          Dafeng</em>. <strong>Yan An</strong> tem no currículo <em>Véu de Sombras</em> e <em>As Nove Camadas de Púrpura</em>.
          Entre os coadjuvantes, <strong>Liu Xiaobei</strong>, que faz Qi Zhongkai, ficou famoso no Brasil com
          <em> The Early Spring</em>, outro c-drama que foi ao topo do ranking da plataforma. A veterana taiwanesa
          <strong> Tien Niu</strong> também aparece, como a avó materna de Wei Rao.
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
          A família de Lu Zhuo é dividida em ramos, cada um com tias, primos e interesses próprios, e isso explica por que a
          mansão do duque parece um tabuleiro. Cada personagem secundário tem um motivo para ajudar ou atrapalhar A-Chou, e o
          roteiro aproveita bem esse elenco grande.
        </p>

        <h2 className="flex items-center gap-2"><Mic className="h-6 w-6 text-geek" />Tem dublagem? Onde assistir</h2>
        <p>
          <strong>Sim, A Noiva da Presilha Dourada é dublada em português.</strong> A própria Netflix Brasil confirmou, no dia
          da estreia, que a série chegou com áudio original e dublagem. Também há legendas em português para quem prefere ouvir
          o mandarim original.
        </p>
        <p>
          O estúdio de dublagem e os nomes dos dubladores brasileiros não foram divulgados oficialmente pela Netflix até a data
          deste artigo. Os créditos de dublagem costumam aparecer no fim de cada episódio; se você quiser saber quem dá voz a
          A-Chou e Lu Zhuo, vale conferir ali.
        </p>
        <p>
          A série está disponível na <strong>Netflix</strong> em vários países, incluindo o Brasil (não está no catálogo dos
          Estados Unidos). Na China, ela é exibida pela Youku, que também publica o trailer oficial em português no canal
          YOUKU Portuguese, no YouTube. A classificação indicativa no Brasil é de <strong>16 anos</strong>.
        </p>
      </div>

      <div className="not-prose grid gap-4 md:grid-cols-3 my-6">
        {[
          ["30", "episódios completos"],
          ["~25 h", "para maratonar tudo"],
          ["16+", "classificação no Brasil"],
        ].map(([n, l]) => (
          <div key={l} className="rounded-xl border border-geek/30 bg-geek/5 p-5 text-center">
            <p className="font-display text-3xl font-bold text-geek">{n}</p>
            <p className="text-sm text-muted-foreground mt-1">{l}</p>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <AdInArticle />

        <h2 className="flex items-center gap-2"><Sparkles className="h-6 w-6 text-geek" />O sucesso na Netflix</h2>
        <p>
          A série não teve grande campanha no Brasil, mas cresceu no boca a boca. Segundo o Top 10 oficial da Netflix, ela
          estreou em 7º lugar no ranking global de séries de língua não inglesa e, na semana seguinte, subiu para o
          <strong> 4º lugar, com 3,8 milhões de visualizações</strong>. Na terceira semana seguida no ranking, ainda somava
          2,6 milhões de visualizações e 56,6 milhões de horas assistidas.
        </p>
        <p>
          No Brasil, chegou ao <strong>4º lugar entre as séries mais vistas</strong> da plataforma na semana até 25 de outubro.
          Na Ásia o desempenho foi ainda maior: liderou o ranking em Hong Kong, Taiwan e Tailândia e entrou no Top 10 de cerca
          de 20 países. Em novembro, o nome da série aparecia entre os assuntos em maior alta nas buscas por "dorama" no Google
          Trends brasileiro.
        </p>
        <p>
          As notas dos fãs acompanham o sucesso. No IMDb, a série tem média em torno de <strong>7,9</strong>, e alguns episódios,
          como o 8 e o 10, passam de 9. No MyDramaList, site de referência para doramas, os primeiros capítulos ficaram perto
          de 8,9.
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
            <li>Curte protagonistas espertas, que vencem pela estratégia.</li>
            <li>Gosta de romance lento, do tipo "inimigos que viram amantes".</li>
            <li>Adora intrigas familiares, segredos de origem e reviravoltas.</li>
            <li>Quer começar nos dramas chineses com uma série dublada.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <h3 className="font-bold text-geek mb-2">⚠️ Talvez não seja para você se...</h3>
          <ul className="text-sm space-y-2 text-foreground/90 list-disc pl-4">
            <li>Prefere temporadas curtas: são 30 episódios longos.</li>
            <li>Busca ação e batalhas: aqui a guerra é dentro de casa.</li>
            <li>Não tem paciência para tramas de etiqueta e nobreza.</li>
          </ul>
        </div>
      </div>

      <div className="prose prose-invert max-w-none">
        <h2>Dicas para assistir</h2>
        <ul>
          <li><strong>Preste atenção nos nomes:</strong> A-Chou usa o nome Wei Rao, e a Wei Rao verdadeira vira Jun Dai. Nos primeiros episódios isso confunde, mas logo fica natural.</li>
          <li><strong>Não pule os primeiros capítulos:</strong> eles montam o tabuleiro. Muitos detalhes plantados ali voltam depois.</li>
          <li><strong>Teste os dois áudios:</strong> a dublagem ajuda na maratona, mas o áudio original mostra as nuances da atuação dupla de Tian Xiwei.</li>
          <li><strong>Cuidado com spoilers:</strong> as redes sociais estão cheias de cortes do final. Se ainda não terminou, evite buscar o nome da série.</li>
        </ul>

        <h2>Séries parecidas para ver depois</h2>
        <p>
          Se você gostou do clima de intriga e romance de época, outros c-dramas da Netflix seguem a mesma linha, como
          <em> The Early Spring</em>, com Liu Xiaobei, e as séries anteriores do casal protagonista, <em>Por Você</em> e
          <em> Véu de Sombras</em>. Para quem gosta da troca de identidades e da heroína estrategista, as histórias de
          "renascimento" e "vingança na mansão" são um gênero inteiro dentro dos doramas chineses. Confira sempre no aplicativo se
          o título tem dublagem, porque isso varia de série para série.
        </p>

        <h2>Vai ter 2ª temporada?</h2>
        <p>
          Até 2 de dezembro de 2026, nem a Netflix nem a Youku anunciaram uma segunda temporada. A primeira cobre o arco
          principal de A-Chou, e a maioria dos dramas chineses adaptados de web novels é planejada como história fechada. Se
          houver novidade, este artigo será atualizado.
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
          Resumindo: <strong>A Noiva da Presilha Dourada</strong> tem uma premissa simples, a troca de noivas, mas a transforma
          em 30 episódios de estratégia, traição, romance e descoberta. É dublada, está completa na Netflix e é uma ótima porta
          de entrada para quem ainda não conhece os dramas chineses de época.
        </p>
      </div>

      <EditorialTake category="geek">
        <p>
          Fazia anos que eu não assistia uma série que me fizesse não querer piscar os olhos, sempre com uma nova traição,
          esquema ou estratégia incrível feita pela protagonista. Essa história vale muito a pena ser apreciada.
        </p>
        <p>
          O que mais me impressionou foi a Tian Xiwei. Ela carrega duas personagens com o mesmo rosto e você nunca tem dúvida de
          quem está em cena. E a A-Chou é aquele tipo de heroína rara: não depende de sorte nem de príncipe, depende da própria
          cabeça. Cada vez que alguém subestima ela, eu já sabia que vinha coisa boa.
        </p>
        <p>
          Meu conselho: comece num fim de semana livre, porque os ganchos do fim de cada episódio são perigosos. E, se puder,
          assista alguns capítulos no áudio original para sentir a diferença entre as duas personagens.
        </p>
      </EditorialTake>

      <ArticleSources
        category="geek"
        sources={[
          { title: "4 primeiros episódios de A Noiva da Presilha Dourada já estão disponíveis", url: "https://www.netflix.com/tudum/pt-br/artigos/a-noiva-da-presilha-dourada-trailer", publisher: "Netflix Tudum", accessedAt: "Dezembro 2026" },
          { title: "Where the Mask Ends", url: "https://www.netflix.com/title/83150089", publisher: "Netflix", accessedAt: "Dezembro 2026" },
          { title: "Where the Mask Ends", url: "https://en.wikipedia.org/wiki/Where_the_Mask_Ends", publisher: "Wikipedia", accessedAt: "Dezembro 2026" },
          { title: "Where the Mask Ends: elenco completo", url: "https://mydramalist.com/760859-jia-jin-chai/cast", publisher: "MyDramaList", accessedAt: "Dezembro 2026" },
          { title: "Where the Mask Ends (TV Series 2026– )", url: "https://www.imdb.com/title/tt42576855/", publisher: "IMDb", accessedAt: "Dezembro 2026" },
          { title: "Quando estreiam os próximos episódios de A Noiva da Presilha Dourada", url: "https://exame.com/pop/quando-estreiam-os-proximos-episodios-de-a-noiva-da-presilha-dourada-na-netflix/", publisher: "Exame", accessedAt: "Dezembro 2026" },
          { title: "Quando saem os episódios de A Noiva da Presilha Dourada?", url: "https://www.techtudo.com.br/noticias/2026/10/quando-saem-os-episodios-de-a-noiva-da-presilha-dourada-veja-datas-do-dorama-streaming.ghtml", publisher: "TechTudo", accessedAt: "Dezembro 2026" },
          { title: "A Noiva da Presilha Dourada: Top 10 da Netflix e dublagem", url: "https://telaverso.com/a-noiva-da-presilha-dourada-netflix/", publisher: "Telaverso", accessedAt: "Dezembro 2026" },
          { title: "A Noiva da Presilha Dourada: onde assistir, se é dublado, episódios e elenco", url: "https://doramadeperto.com.br/a-noiva-da-presilha-dourada-netflix-dublado-episodios-elenco/", publisher: "Dorama de Perto", accessedAt: "Dezembro 2026" },
        ]}
      />

      <RelatedPosts currentSlug={SLUG} />
      <CommentSection postId={SLUG} postTitle={TITLE} category="geek" />
    </article>
  );
};

export default ANoivaDaPresilhaDouradaGuia2026;
