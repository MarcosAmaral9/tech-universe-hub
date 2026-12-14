import { useEffect } from "react";
import { Calendar, Clock, User, Tv, Landmark, Coins, Swords, Users, Bot, Globe2, ListOrdered, Rocket, Flame } from "lucide-react";
import { trackArticleRead } from "@/hooks/useReadingHistory";
import BackNavigation from "@/components/BackNavigation";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import AuthorBio from "@/components/AuthorBio";
import EditorialTake from "@/components/EditorialTake";
import ArticleSources from "@/components/ArticleSources";
import CategoryBadge from "@/components/CategoryBadge";
import CommentSection from "@/components/CommentSection";
import RelatedPosts from "@/components/RelatedPosts";
import heroImg from "@/assets/star-wars-guerra-dos-clones-guia-2026.webp";

const SLUG = "star-wars-a-guerra-dos-clones-guia-completo-temporadas-planetas-2026";
const TITLE = "Star Wars: A Guerra dos Clones — Guia Completo: Política, Facções, Jedi e Sith, Temporadas e Planetas";

const FICHA = [
  ["Título original", "Star Wars: The Clone Wars"],
  ["Criador", "George Lucas"],
  ["Direção de supervisão", "Dave Filoni"],
  ["Produção", "Lucasfilm Animation"],
  ["Filme de abertura", "Star Wars: A Guerra dos Clones, lançado nos cinemas em agosto de 2008"],
  ["Estreia da série", "3 de outubro de 2008, no Cartoon Network"],
  ["Temporadas", "7 temporadas, 133 episódios (sem contar o filme)"],
  ["Fim da série", "4 de maio de 2020, com a 7ª temporada no Disney+"],
  ["Onde assistir hoje", "Disney+, com áudio dublado em português e legendas"],
  ["Período na saga", "Entre Episódio II: Ataque dos Clones e Episódio III: A Vingança dos Sith"],
];

const TEMPORADAS = [
  { n: "Filme (2008)", eps: "1 longa", onde: "Cinemas", destaque: "Anakin ganha uma aprendiz, Ahsoka Tano, e os dois precisam resgatar o filho de Jabba, o Hutt, para garantir rotas comerciais à República." },
  { n: "1ª temporada — Liberdade de Ryloth", eps: "22 episódios", onde: "Cartoon Network, 2008–2009", destaque: "Apresenta a dinâmica entre Anakin, Obi-Wan e Ahsoka, o General Grievous e a frente de batalha em Ryloth. Episódio essencial: \"Rookies\", com os clones de um posto avançado." },
  { n: "2ª temporada — Caçadores de Recompensa", eps: "22 episódios", onde: "Cartoon Network, 2009–2010", destaque: "Cad Bane vira o grande vilão de aluguel, surge Boba Fett adolescente e a série visita Mandalore pela primeira vez." },
  { n: "3ª temporada — Segredos Revelados", eps: "22 episódios", onde: "Cartoon Network, 2010–2011", destaque: "Arcos das Irmãs da Noite em Dathomir e a trilogia de Mortis, uma das mais comentadas sobre a Força." },
  { n: "4ª temporada — Batalhas Lendárias", eps: "22 episódios", onde: "Cartoon Network, 2011–2012", destaque: "Arco de Umbara, focado no ponto de vista dos clones, e o retorno de um antigo vilão." },
  { n: "5ª temporada", eps: "20 episódios", onde: "Cartoon Network, 2012–2013", destaque: "Onderon e a guerra de guerrilha, Ahsoka liderando jovens Jedi e um arco judicial que muda a série." },
  { n: "6ª temporada — As Missões Perdidas", eps: "13 episódios", onde: "Netflix, 2014", destaque: "Lançada após o cancelamento no Cartoon Network: investiga um segredo dos clones e mostra Yoda numa jornada pessoal." },
  { n: "7ª temporada — A Temporada Final", eps: "12 episódios", onde: "Disney+, 2020", destaque: "Traz o Esquadrão Classe Ruim (Bad Batch) e o Cerco de Mandalore, que conecta a série a A Vingança dos Sith." },
];

const PLANETAS = [
  ["Coruscant", "Capital da República, um planeta inteiro coberto por cidade. Abriga o Senado Galáctico e o Templo Jedi. É onde as decisões políticas — e as conspirações — acontecem."],
  ["Kamino", "Mundo oceânico de tempestades constantes, fora dos mapas oficiais. Os kaminoanos, especialistas em genética, fabricam o exército clone em cidades sobre palafitas."],
  ["Geonosis", "Planeta desértico e rochoso, sede de fábricas de droides. Ali começou a guerra, na batalha mostrada no Episódio II, e a série volta a ele em operações de grande escala."],
  ["Ryloth", "Mundo natal dos twi'leks, explorado pela Federação do Comércio. Seus campos de ar quente e cânions são palco de uma das primeiras campanhas de libertação da série."],
  ["Christophsis", "Planeta de cidades e formações de cristal, onde se passa a abertura do filme de 2008 e o primeiro combate de Ahsoka ao lado de Anakin."],
  ["Mandalore", "Mundo dos mandalorianos, marcado por guerras antigas. Sob a duquesa Satine, declarou neutralidade e vive sob a tensão entre pacifistas e o grupo extremista Death Watch."],
  ["Umbara", "Planeta de escuridão quase permanente e vegetação bioluminescente, um dos ambientes mais hostis da série para os soldados clones."],
  ["Dathomir", "Mundo de céu avermelhado, lar das Irmãs da Noite, bruxas que usam magia ligada ao lado sombrio, e dos Irmãos da Noite zabraks."],
  ["Mortis", "Um reino fora do espaço comum, habitado por três seres que encarnam o equilíbrio da Força: o Pai, a Filha (luz) e o Filho (sombra)."],
  ["Onderon", "Planeta de selvas e muralhas, onde rebeldes locais enfrentam um rei aliado aos Separatistas — um ensaio do que seria a Aliança Rebelde."],
  ["Lothal", "Mundo de planícies na Orla Exterior que ganha importância no futuro da saga, em Star Wars Rebels."],
  ["Naboo", "Planeta verde e de lagos, terra natal de Padmé Amidala e de Palpatine, ponto de partida de toda a crise política."],
  ["Tatooine", "Deserto de dois sóis sob controle dos Hutts; as rotas comerciais da região tornam os criminosos peças do tabuleiro da guerra."],
  ["Florrum e Lola Sayu", "Florrum é base do pirata Hondo Ohnaka; Lola Sayu abriga a temida prisão separatista conhecida como Cidadela."],
];

const FAQ: [string, string][] = [
  ["Quantas temporadas e episódios tem Star Wars: A Guerra dos Clones?", "São 7 temporadas e 133 episódios, exibidos entre 2008 e 2020, além do filme animado lançado nos cinemas em 2008."],
  ["Onde assistir A Guerra dos Clones no Brasil?", "Todas as temporadas e o filme estão no Disney+, com dublagem em português e legendas."],
  ["Em que ordem devo assistir?", "Para iniciantes, a ordem de lançamento funciona bem: filme e depois temporadas 1 a 7. A StarWars.com também publicou uma ordem cronológica oficial para quem quer seguir a linha do tempo."],
  ["A Guerra dos Clones é canônica?", "Sim. Quando a Lucasfilm reorganizou o cânone em 2014, o filme e a série foram mantidos como parte oficial da história, ao lado dos filmes."],
  ["Precisa ver os filmes antes?", "É recomendável ter visto o Episódio II. A série se passa entre os Episódios II e III, e a 7ª temporada fica mais forte se você assistir ao Episódio III logo depois."],
  ["Quem é Ahsoka Tano?", "É a aprendiz padawan de Anakin Skywalker, criada para a série. Ela se tornou uma das personagens mais populares de Star Wars e ganhou uma série própria, Ahsoka."],
  ["A série é para crianças?", "Começa com um tom mais leve, mas fica mais séria a cada temporada, tratando de guerra, política e perda. A classificação no Disney+ é a partir de 12 anos em grande parte dos episódios; confira no app."],
];

const Box = ({ title, children, tone = "geek" }: { title: string; children: React.ReactNode; tone?: string }) => (
  <div className={`not-prose my-8 rounded-xl border p-6 ${tone === "red" ? "border-red-500/30 bg-red-500/5" : tone === "blue" ? "border-sky-400/30 bg-sky-400/5" : "border-geek/30 bg-geek/5"}`}>
    <h3 className={`font-display text-xl font-bold mb-3 ${tone === "red" ? "text-red-400" : tone === "blue" ? "text-sky-300" : "text-geek"}`}>{title}</h3>
    <div className="space-y-3 leading-relaxed text-foreground/90">{children}</div>
  </div>
);

const StarWarsGuerraDosClonesGuia2026 = () => {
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
            <Tv className="h-4 w-4" /> Animação · Star Wars · Disney+
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-bold mt-4 mb-4">{TITLE}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><User className="h-4 w-4" />VICIO&lt;CODE&gt;</span>
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />6 de Dezembro, 2026</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4" />18 min de leitura</span>
        </div>
        <ShareWhatsApp />
        <AuthorBio category="geek" publishedAt="6 de Dezembro, 2026" />
      </header>

      <figure className="mb-8">
        <img src={heroImg} alt="Ilustração original de cavaleiros com espadas de energia azul, uma aprendiz alienígena e um guerreiro com espada vermelha diante de um exército de soldados de armadura branca e naves num céu alaranjado" width={1376} height={768} className="w-full rounded-xl object-cover" fetchPriority="high" />
        <figcaption className="mt-2 text-xs text-muted-foreground">Ilustração editorial inspirada no clima da série; não é imagem oficial.</figcaption>
      </figure>

      <div className="prose prose-invert prose-lg max-w-none">
        <p className="lead">
          <em>Star Wars: A Guerra dos Clones</em> é, para muitos fãs, a melhor coisa que a saga produziu fora dos cinemas. A animação criada por George Lucas e comandada por Dave Filoni preencheu o espaço de três anos entre o <em>Episódio II</em> e o <em>Episódio III</em>, transformou personagens secundários em protagonistas e explicou, com calma, como uma república democrática se entregou nas mãos de um ditador.
        </p>
        <p>
          Neste guia você encontra tudo o que precisa: a política e a economia por trás do conflito, por que a guerra começou, as facções rivais, a Ordem Jedi e os Sith, a criação dos clones e dos droides, as armas, os planetas mais importantes e um roteiro das sete temporadas com os episódios essenciais. Tudo sem spoilers dos finais dos arcos.
        </p>

        <h2 className="flex items-center gap-3"><Tv className="h-7 w-7 text-geek" />Ficha técnica</h2>
        <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left">
            <tbody>
              {FICHA.map(([k, v]) => (
                <tr key={k} className="border-b border-border last:border-0">
                  <th className="bg-geek/10 px-4 py-3 font-semibold text-geek w-1/3">{k}</th>
                  <td className="px-4 py-3">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          A produção usa animação 3D com um traço inspirado em bonecos esculpidos e em pinturas, com rostos angulosos e cores fortes. O visual evoluiu muito ao longo dos anos: a 7ª temporada, feita mais de uma década depois da primeira, tem iluminação, cenários e lutas coreografadas em outro nível, com captura de movimentos de dublês para os duelos de sabre de luz.
        </p>

        <h2>Onde a série se encaixa na linha do tempo</h2>
        <p>
          As Guerras Clônicas começam na Batalha de Geonosis, mostrada no final de <em>Ataque dos Clones</em>, e terminam com a Ordem 66, em <em>A Vingança dos Sith</em>. Os filmes mostram só o começo e o fim desse conflito. A série ocupa o meio: três anos de campanhas, missões diplomáticas, espionagem, crises no Senado e dramas pessoais.
        </p>
        <p>
          Por isso a série funciona como uma ponte. Quem vê <em>A Guerra dos Clones</em> antes do <em>Episódio III</em> entende melhor a amizade entre Anakin e Obi-Wan, a confiança de Anakin em Palpatine, o cansaço dos Jedi com a guerra e o peso da ordem que os clones recebem no fim. A animação também liga a era das prequelas a produções posteriores, como <em>Star Wars Rebels</em>, <em>The Bad Batch</em>, <em>Tales of the Jedi</em> e <em>Ahsoka</em>.
        </p>

        <h2 className="flex items-center gap-3"><Landmark className="h-7 w-7 text-geek" />A política: como a República caiu por dentro</h2>
        <p>
          A grande história escondida em <em>A Guerra dos Clones</em> não é a das batalhas, e sim a da política. A República Galáctica é uma união de milhares de sistemas estelares representados no Senado Galáctico, em Coruscant. Ela durou mil anos sem um exército próprio: a paz era mantida pela diplomacia e pelos Jedi, que atuavam como guardiões.
        </p>
        <p>
          Esse modelo estava doente. O Senado era lento, cheio de burocracia e controlado por interesses econômicos. Sistemas mais pobres, principalmente na Orla Exterior, se sentiam ignorados e explorados por impostos e por regras de comércio que favoreciam o centro da galáxia.
        </p>
        <Box title="O papel de Palpatine" tone="red">
          <p>
            Sheev Palpatine, senador de Naboo, virou Chanceler Supremo após a crise do <em>Episódio I</em>. No <em>Episódio II</em>, o Senado lhe concedeu poderes emergenciais para criar o Grande Exército da República. Em segredo, ele também é Darth Sidious, o Lorde Sith que manipula os dois lados da guerra.
          </p>
          <p>
            Na série, a cada crise o chanceler pede — e recebe — mais poder: controle sobre os bancos, sobre a segurança de Coruscant, sobre os governadores regionais. Cada passo parece razoável no momento, e é assim que a democracia se desmonta sem ninguém perceber.
          </p>
        </Box>
        <p>
          Do outro lado está Padmé Amidala, senadora de Naboo. É ela quem dá rosto à política na série: participa de negociações de paz, tenta aprovar leis para limitar os gastos militares, investiga corrupção e se reúne em segredo com antigos amigos que estão do lado separatista. Senadores como Bail Organa, de Alderaan, e Mon Mothma, de Chandrila, formam com ela um pequeno grupo que resiste à concentração de poder — a semente do que mais tarde virará a Aliança Rebelde.
        </p>
        <p>
          A série também mostra os sistemas neutros. Mandalore, governado pela duquesa Satine Kryze, lidera um conselho de planetas que se recusam a tomar partido. A neutralidade, porém, é difícil de sustentar: há pressão dos dois lados, contrabando, sabotagem e grupos internos que querem a guerra. Esse dilema — se é possível ficar de fora de um conflito galáctico — aparece várias vezes ao longo das temporadas.
        </p>

        <h2 className="flex items-center gap-3"><Coins className="h-7 w-7 text-geek" />A economia: quem lucra com a guerra</h2>
        <p>
          Em Star Wars, a guerra é também um grande negócio. Os Separatistas não são só planetas insatisfeitos: são apoiados por corporações gigantes que fornecem dinheiro, fábricas e soldados-robôs. As principais são:
        </p>
        <ul>
          <li><strong>Federação do Comércio:</strong> o conglomerado de transporte e comércio que bloqueou Naboo no <em>Episódio I</em>. Comandada pelo vice-rei Nute Gunray, fornece naves e exércitos de droides.</li>
          <li><strong>Clã Bancário Intergaláctico:</strong> liderado por San Hill, financia os Separatistas e controla boa parte do crédito da galáxia. A série mostra como a guerra é paga com empréstimos e dívidas.</li>
          <li><strong>Tecnounião:</strong> a corporação de tecnologia de Wat Tambor, que produz armamentos e droides.</li>
          <li><strong>Guilda do Comércio e Aliança Corporativa:</strong> grupos mercantis que também apoiam a Confederação em troca de vantagens.</li>
        </ul>
        <p>
          O lado da República também tem seu custo. Manter milhões de clones, naves de guerra e frotas inteiras exige dinheiro. Em vários episódios, o Senado discute novos empréstimos e a desregulamentação dos bancos para pagar a guerra, e Padmé alerta para o risco de afundar a República em dívidas. Num dos arcos de Mandalore, a guerra provoca inflação, escassez e contrabando de alimentos, mostrando que até planetas neutros sofrem economicamente.
        </p>
        <p>
          Há também os Hutts, que controlam as rotas comerciais da Orla Exterior. Por isso, logo no filme de 2008, a República e os Separatistas disputam o apoio de Jabba: quem tiver acesso às rotas hiperespaciais dos Hutts leva vantagem logística na guerra.
        </p>

        <h2 className="flex items-center gap-3"><Flame className="h-7 w-7 text-geek" />Por que a guerra começou</h2>
        <p>
          A guerra é resultado de um plano montado por Darth Sidious ao longo de anos. Os passos principais são estes:
        </p>
        <ol>
          <li><strong>A crise de Naboo (Episódio I):</strong> a Federação do Comércio bloqueia Naboo em protesto contra impostos sobre rotas comerciais. A crise derruba o chanceler Valorum e coloca Palpatine no cargo mais alto da República.</li>
          <li><strong>O movimento separatista:</strong> o Conde Dooku, ex-mestre Jedi que abandonou a Ordem, lidera milhares de sistemas que declaram sair da República. O discurso é contra a corrupção do Senado, mas Dooku é aprendiz secreto de Sidious.</li>
          <li><strong>O exército secreto:</strong> anos antes, um pedido em nome do mestre Jedi Sifo-Dyas encomendou aos kaminoanos um exército de clones para a República. Ninguém no Conselho Jedi sabia disso.</li>
          <li><strong>A Batalha de Geonosis (Episódio II):</strong> os Jedi descobrem os Separatistas montando exércitos de droides em Geonosis. A República usa os clones pela primeira vez, e a guerra começa oficialmente.</li>
        </ol>
        <p>
          O detalhe genial do plano é que Sidious controla os dois lados. Se a República vencer, ele sai como o herói que salvou a democracia; se a guerra se arrastar, ganha mais poderes emergenciais. E a guerra desgasta os Jedi, que passam a agir como generais em vez de guardiões da paz.
        </p>

        <h2 className="flex items-center gap-3"><Users className="h-7 w-7 text-geek" />As facções rivais</h2>
        <h3>República Galáctica</h3>
        <p>
          O governo legítimo, com sede em Coruscant. Conta com o Grande Exército da República, formado por clones e comandado por generais Jedi. A Marinha da República usa destróieres da classe Venator e transportes de tropas.
        </p>
        <h3>Confederação de Sistemas Independentes (Separatistas)</h3>
        <p>
          Liderada politicamente pelo Conde Dooku, com o General Grievous como comandante militar e um conselho de líderes corporativos. Tem um parlamento próprio, com senadores separatistas que, em alguns episódios, também querem a paz — mostrando que nem todos do outro lado são vilões.
        </p>
        <h3>Os Hutts e o submundo</h3>
        <p>
          Os grandes clãs do crime, liderados pelos Hutts, negociam com quem pagar mais. Ao redor deles orbitam caçadores de recompensa como Cad Bane, Aurra Sing, Bossk, Embo e o jovem Boba Fett, além de piratas como Hondo Ohnaka, um dos personagens mais carismáticos da série.
        </p>
        <h3>Death Watch e o Coletivo Sombra</h3>
        <p>
          O Death Watch é um grupo mandaloriano que quer devolver Mandalore às suas tradições guerreiras e derrubar o governo pacifista de Satine. Mais tarde, surge o Coletivo Sombra, uma aliança entre organizações criminosas que vira uma terceira força na guerra.
        </p>
        <h3>Os mandalorianos</h3>
        <p>
          A série foi a obra que mais aprofundou a cultura mandaloriana nas animações: clãs, armaduras de beskar, a disputa pelo Sabre Negro e personagens como Bo-Katan Kryze, que depois apareceria em live-action em <em>The Mandalorian</em>.
        </p>

        <h2 className="flex items-center gap-3"><Swords className="h-7 w-7 text-geek" />Jedi e Sith</h2>
        <Box title="A Ordem Jedi" tone="blue">
          <p>
            Os Jedi são guardiões da paz que usam o lado luminoso da Força. Durante a guerra, o Conselho Jedi aceita comandar o exército clone, uma decisão que divide a Ordem e que a série questiona várias vezes: os Jedi estão defendendo a paz ou virando soldados?
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Anakin Skywalker:</strong> general impulsivo e brilhante, o Escolhido da profecia. A série mostra seu lado heroico e os sinais de que algo dá errado.</li>
            <li><strong>Obi-Wan Kenobi:</strong> o negociador, conhecido na guerra como "o Negociador", mestre e amigo de Anakin.</li>
            <li><strong>Ahsoka Tano:</strong> a padawan togruta de Anakin, criada para a série. Começa como uma adolescente confiante e se torna uma das personagens mais fortes da saga.</li>
            <li><strong>Yoda, Mace Windu, Plo Koon, Kit Fisto, Luminara Unduli, Aayla Secura e Ki-Adi-Mundi:</strong> mestres do Conselho e generais em frentes diferentes.</li>
            <li><strong>Asajj Ventress e outros caminhos:</strong> a série também mostra quem sai da Ordem ou fica entre os dois lados.</li>
          </ul>
        </Box>
        <Box title="Os Sith e o lado sombrio" tone="red">
          <p>
            Os Sith seguem a "Regra de Dois": um mestre e um aprendiz. Na guerra, o mestre é Darth Sidious e o aprendiz é Darth Tyranus, o Conde Dooku.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Darth Sidious:</strong> o manipulador por trás de tudo, quase sempre visto em hologramas encapuzados.</li>
            <li><strong>Conde Dooku:</strong> elegante, frio e um dos melhores duelistas da galáxia.</li>
            <li><strong>Asajj Ventress:</strong> assassina treinada por Dooku, com dois sabres vermelhos curvos que se unem.</li>
            <li><strong>Savage Opress:</strong> zabrak transformado em guerreiro pela magia das Irmãs da Noite.</li>
            <li><strong>Maul:</strong> o ex-aprendiz de Sidious, dado como morto no <em>Episódio I</em>, retorna na série e se torna uma peça imprevisível do conflito.</li>
            <li><strong>Mãe Talzin e as Irmãs da Noite:</strong> bruxas de Dathomir que usam uma magia sombria diferente da dos Sith.</li>
          </ul>
        </Box>
        <p>
          A série também mergulha na mitologia da Força como nenhum filme tinha feito: o arco de Mortis fala de equilíbrio entre luz e sombra, as missões de Yoda na 6ª temporada exploram a vida após a morte na Força, e os padawans mostram como os jovens Jedi constroem seus sabres na cerimônia chamada A Reunião, em Ilum.
        </p>

        <h2 className="flex items-center gap-3"><Users className="h-7 w-7 text-geek" />A criação dos clones</h2>
        <p>
          O exército clone foi criado em Kamino a partir do DNA de Jango Fett, um caçador de recompensas mandaloriano. Os kaminoanos alteraram os genes para acelerar o crescimento — um clone fica adulto em cerca de dez anos — e para deixá-los mais obedientes. Cada soldado recebe treinamento militar desde a infância, com instrutores como caçadores de recompensa contratados.
        </p>
        <p>
          A grande sacada da série é mostrar que clones não são iguais. Eles escolhem apelidos, cortes de cabelo, tatuagens e pinturas na armadura, e têm personalidades diferentes. Alguns dos mais conhecidos:
        </p>
        <ul>
          <li><strong>Capitão Rex:</strong> líder da 501ª Legião, sob Anakin, e um dos personagens mais amados da série.</li>
          <li><strong>Comandante Cody:</strong> líder da 212ª, que lutava com Obi-Wan.</li>
          <li><strong>Fives e Echo:</strong> recrutas apresentados na 1ª temporada, cuja trajetória acompanha a série toda.</li>
          <li><strong>Esquadrão Classe Ruim (Bad Batch):</strong> clones com mutações que lhes dão habilidades especiais — Hunter, Wrecker, Tech e Crosshair. Ganharam uma série própria em 2021.</li>
          <li><strong>Comandantes Wolffe, Gree, Bly e Fox:</strong> líderes de outras legiões e da guarda de Coruscant.</li>
        </ul>
        <p>
          Os clones também carregam um segredo ligado a chips implantados no cérebro durante a criação. A série investiga esse mistério com cuidado na 6ª temporada — e vale descobrir assistindo, porque ele explica uma das cenas mais trágicas da saga.
        </p>

        <h2 className="flex items-center gap-3"><Bot className="h-7 w-7 text-geek" />Os droides</h2>
        <p>
          Se a República luta com soldados de carne e osso, os Separatistas apostam em quantidade: exércitos de droides produzidos em massa em fábricas como as de Geonosis. A série mostra vários modelos:
        </p>
        <ul>
          <li><strong>Droide de batalha B1:</strong> o soldado básico, magrelo e pouco inteligente, famoso pelo "Positivo, positivo". É o alívio cômico da série.</li>
          <li><strong>Super droide de batalha B2:</strong> mais robusto e blindado, com blasters embutidos nos braços.</li>
          <li><strong>Droideka (droide destruidor):</strong> rola em forma de roda, se abre e ataca com escudos de energia.</li>
          <li><strong>Droides comando:</strong> versões de elite, mais rápidas e capazes de usar disfarces.</li>
          <li><strong>Droides aranha e tanques:</strong> como os droides octuptarra e as unidades de artilharia.</li>
          <li><strong>Droides tácticos:</strong> estrategistas que comandam frotas.</li>
        </ul>
        <p>
          Do lado da República, os droides de destaque são R2-D2, astromecânico de Anakin que protagoniza um arco inteiro de missão especial, e C-3PO. E existe o caso especial do General Grievous: ele não é um droide, mas um ciborgue kaleesh, com corpo quase todo mecânico, treinado por Dooku para lutar com sabres de luz roubados de Jedi derrotados.
        </p>

        <h2 className="flex items-center gap-3"><Rocket className="h-7 w-7 text-geek" />Armas, naves e tecnologia</h2>
        <h3>Sabres de luz e cristais kyber</h3>
        <p>
          O sabre de luz é a arma dos Jedi e dos Sith. Sua lâmina é alimentada por um cristal kyber, que, na tradição Jedi, o padawan encontra nas cavernas de Ilum. Na série, aparecem variações como os dois sabres de Ahsoka (um principal e um shoto, menor), os sabres curvos de Ventress, o sabre de lâmina dupla de Maul e o Sabre Negro, uma arma ancestral de lâmina escura disputada pelos mandalorianos.
        </p>
        <h3>Blasters</h3>
        <ul>
          <li><strong>DC-15A e DC-15S:</strong> o rifle e a carabina padrão dos clones.</li>
          <li><strong>DC-17:</strong> as pistolas usadas por oficiais como Rex, geralmente em dupla.</li>
          <li><strong>E-5:</strong> o blaster básico dos droides B1.</li>
          <li><strong>Westar-34:</strong> as pistolas de Jango Fett, herdadas na cultura mandaloriana.</li>
        </ul>
        <h3>Naves e veículos</h3>
        <ul>
          <li><strong>Destróier Estelar classe Venator:</strong> o porta-naves da República, com casco em forma de ponta de flecha.</li>
          <li><strong>LAAT (canhoneira de assalto):</strong> leva tropas clone direto para a batalha.</li>
          <li><strong>Caças V-19, ARC-170 e Interceptores Jedi:</strong> os caças da República e dos generais Jedi.</li>
          <li><strong>Caças droides Abutre e tri-caças:</strong> os caças autônomos separatistas.</li>
          <li><strong>Couraçados Munificent e Providence:</strong> naves de guerra da Confederação.</li>
          <li><strong>AT-TE e AT-RT:</strong> os andadores de terreno usados pelos clones.</li>
        </ul>

        <h2 className="flex items-center gap-3"><Globe2 className="h-7 w-7 text-geek" />Planetas importantes</h2>
        <div className="not-prose my-6 grid gap-4 md:grid-cols-2">
          {PLANETAS.map(([nome, desc]) => (
            <div key={nome} className="rounded-xl border border-border bg-card/60 p-5">
              <p className="font-display text-lg font-bold text-geek mb-2">{nome}</p>
              <p className="leading-relaxed text-foreground/90">{desc}</p>
            </div>
          ))}
        </div>

        <h2 className="flex items-center gap-3"><ListOrdered className="h-7 w-7 text-geek" />Temporadas e episódios</h2>
        <p>
          A série tem 133 episódios, de cerca de 22 minutos cada. Uma característica importante: os episódios não foram exibidos em ordem cronológica. Muitas temporadas misturam arcos de épocas diferentes da guerra, então não estranhe se um personagem aparecer num episódio e só for apresentado depois.
        </p>
        <div className="not-prose my-6 space-y-4">
          {TEMPORADAS.map((t) => (
            <div key={t.n} className="rounded-xl border border-geek/25 bg-geek/5 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <p className="font-display text-lg font-bold text-geek">{t.n}</p>
                <span className="text-sm text-muted-foreground">{t.eps} · {t.onde}</span>
              </div>
              <p className="leading-relaxed text-foreground/90">{t.destaque}</p>
            </div>
          ))}
        </div>
        <h3>Arcos essenciais para não perder</h3>
        <ul>
          <li><strong>Rookies (T1):</strong> o primeiro episódio a mostrar os clones como indivíduos.</li>
          <li><strong>Libertação de Ryloth (T1):</strong> três episódios que mostram uma campanha completa de libertação.</li>
          <li><strong>Mortis (T3):</strong> trilogia sobre a mitologia da Força.</li>
          <li><strong>Umbara (T4):</strong> quatro episódios intensos sobre a lealdade dos clones a um comandante questionável.</li>
          <li><strong>Onderon (T5):</strong> a guerra de guerrilha e o dilema de armar rebeldes.</li>
          <li><strong>O último arco da T5:</strong> um julgamento que muda o rumo de Ahsoka.</li>
          <li><strong>O mistério dos clones (T6):</strong> investigação conduzida por Fives.</li>
          <li><strong>Cerco de Mandalore (T7):</strong> os quatro episódios finais, considerados por muitos fãs o ponto alto da série.</li>
        </ul>

        <h2>Em que ordem assistir</h2>
        <p>
          Há dois caminhos. A <strong>ordem de lançamento</strong> (filme e depois temporadas 1 a 7) é a mais simples e a que recomendamos para a primeira vez, porque acompanha a evolução da animação e do tom. A <strong>ordem cronológica</strong>, divulgada pela própria StarWars.com, reorganiza os episódios pela linha do tempo da guerra; é ótima para uma segunda maratona.
        </p>
        <p>
          Uma dica bastante usada pelos fãs: assistir aos quatro primeiros episódios do Cerco de Mandalore (os últimos da 7ª temporada) junto com <em>A Vingança dos Sith</em>, porque eles acontecem ao mesmo tempo. Depois da série, a jornada continua em <em>The Bad Batch</em>, <em>Tales of the Jedi</em>, <em>Star Wars Rebels</em> e <em>Ahsoka</em>.
        </p>

        <h2>Dublagem e onde assistir</h2>
        <p>
          A série completa e o filme estão no Disney+, com áudio dublado em português do Brasil e legendas. A série foi exibida originalmente no Brasil pelo Cartoon Network, onde ganhou a primeira dublagem. Os créditos de dublagem de cada temporada podem ser conferidos no próprio app do Disney+.
        </p>

        <h2>Por que vale a pena assistir</h2>
        <ul>
          <li><strong>Dá profundidade às prequelas:</strong> depois da série, Anakin, Obi-Wan e Padmé ganham novas camadas, e o <em>Episódio III</em> fica muito mais impactante.</li>
          <li><strong>Ahsoka Tano:</strong> uma das melhores personagens da saga, com uma evolução construída ao longo de sete temporadas.</li>
          <li><strong>Os clones como pessoas:</strong> a série humaniza soldados que nos filmes eram só armaduras brancas.</li>
          <li><strong>Variedade:</strong> há arcos de guerra, de espionagem, de política, de terror, de comédia e de mitologia.</li>
          <li><strong>Um final marcante:</strong> a 7ª temporada fecha a série com uma das sequências mais elogiadas de Star Wars.</li>
        </ul>
        <p>
          O único aviso: as primeiras temporadas têm episódios mais infantis e alguns arcos "de preenchimento". Se você travar no começo, vale continuar — a série melhora muito a partir da 3ª temporada.
        </p>

        <h2>Perguntas frequentes</h2>
        <div className="not-prose space-y-4">
          {FAQ.map(([q, a]) => (
            <section key={q} className="rounded-xl border border-border bg-card/50 p-5">
              <h3 className="font-display font-bold text-geek">{q}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{a}</p>
            </section>
          ))}
        </div>
      </div>

      <EditorialTake category="geek" title="Análise do Marcos: a guerra que explica Star Wars">
        <p>
          <em>A Guerra dos Clones</em> é a obra que me fez entender as prequelas. Nos filmes, a queda da República acontece rápido demais; na série, ela é lenta, burocrática e assustadoramente plausível, uma votação de cada vez.
        </p>
        <p>
          E é impossível não se apegar a Rex, Fives e Ahsoka. Quando a série chega ao final, você já não está vendo bonecos de armadura branca, está vendo amigos. Se você só conhece Star Wars pelos filmes, comece hoje pelo Disney+ e tenha paciência com a 1ª temporada: a recompensa vem.
        </p>
      </EditorialTake>

      <ArticleSources
        category="geek"
        sources={[
          { title: "Star Wars: The Clone Wars", url: "https://www.starwars.com/series/star-wars-the-clone-wars", publisher: "StarWars.com", accessedAt: "Dezembro 2026" },
          { title: "Star Wars: The Clone Wars Chronological Episode Order", url: "https://www.starwars.com/news/star-wars-the-clone-wars-chronological-episode-order", publisher: "StarWars.com", accessedAt: "Dezembro 2026" },
          { title: "Star Wars: The Clone Wars (2008 TV series)", url: "https://en.wikipedia.org/wiki/Star_Wars:_The_Clone_Wars_(2008_TV_series)", publisher: "Wikipedia", accessedAt: "Dezembro 2026" },
          { title: "Star Wars: The Clone Wars", url: "https://www.imdb.com/title/tt0458290/", publisher: "IMDb", accessedAt: "Dezembro 2026" },
          { title: "Star Wars: The Clone Wars (TV series)", url: "https://starwars.fandom.com/wiki/Star_Wars:_The_Clone_Wars_(2008_TV_series)", publisher: "Wookieepedia", accessedAt: "Dezembro 2026" },
          { title: "Star Wars: A Guerra dos Clones", url: "https://www.disneyplus.com/pt-br/browse/entity-a6c4d9a6-1b3f-4e8f-9b1b-7f0e0e9b1d6c", publisher: "Disney+", accessedAt: "Dezembro 2026" },
        ]}
      />

      <RelatedPosts currentSlug={SLUG} />
      <CommentSection postId={SLUG} postTitle={TITLE} category="geek" />
    </article>
  );
};

export default StarWarsGuerraDosClonesGuia2026;
