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
import { AdLeaderboard, AdInArticle, AdRectangle } from "@/components/AdSense";
import { AlertTriangle, Anchor, BarChart3, Calendar, Clock, Cpu, Factory, HelpCircle, Landmark, PiggyBank, ShoppingBag, TrainFront, Wallet, Zap, User, Pickaxe, Scale } from "lucide-react";
import heroImg from "@/assets/influencia-china-brasil-2026.webp";

const SLUG = "influencia-financeira-china-brasil-portos-energia-ferrovias-2026";
const TITLE = "A Influência Financeira da China no Brasil: Produtos, Portos, Energia, Ferrovias e Data Centers";

const TIMELINE = [
  { ano: "1974", fato: "Brasil e China estabelecem relações diplomáticas e abrem embaixadas em Pequim e Brasília." },
  { ano: "1993", fato: "Os dois países firmam uma \"Parceria Estratégica\", a primeira desse tipo da China com um país em desenvolvimento." },
  { ano: "2009", fato: "A China passa os Estados Unidos e se torna a maior parceira comercial do Brasil. No mesmo ano, o China Development Bank empresta US$ 10 bilhões à Petrobras." },
  { ano: "2010", fato: "A State Grid chega ao Brasil comprando linhas de transmissão. Começa a fase dos grandes investimentos chineses no país." },
  { ano: "2013", fato: "As petroleiras estatais CNOOC e CNPC entram no consórcio do campo de Libra, no pré-sal, com 10% cada." },
  { ano: "2016–2017", fato: "Auge das aquisições: China Three Gorges assume as usinas de Jupiá e Ilha Solteira, SPIC leva São Simão, State Grid compra o controle da CPFL e a China Merchants compra o terminal TCP, em Paranaguá." },
  { ano: "2023", fato: "BYD anuncia a fábrica de Camaçari (BA), no antigo complexo da Ford. As exportações brasileiras para a China batem o recorde de US$ 104 bilhões." },
  { ano: "2024", fato: "A relação é elevada a \"Comunidade de Futuro Compartilhado\". O Brasil assina dezenas de acordos, mas não adere formalmente à Nova Rota da Seda." },
  { ano: "2025", fato: "Comércio bilateral recorde de US$ 171 bilhões; o Brasil é o país que mais recebe investimentos chineses no mundo (US$ 6,1 bilhões). Acordo para estudar a ferrovia até o porto de Chancay, no Peru." },
  { ano: "2026", fato: "Obras do data center da ByteDance no Pecém (CE) avançam, enquanto bancos reavaliam o financiamento por causa das restrições dos EUA a chips de IA." },
];

const ATIVOS = [
  { setor: "Energia", empresa: "State Grid", ativo: "Linhas de ultra-alta tensão de Belo Monte e controle da CPFL" },
  { setor: "Energia", empresa: "China Three Gorges (CTG)", ativo: "Usinas de Jupiá e Ilha Solteira e ex-ativos da Duke Energy" },
  { setor: "Energia", empresa: "SPIC", ativo: "Usina hidrelétrica de São Simão (MG/GO)" },
  { setor: "Portos", empresa: "China Merchants Port", ativo: "Terminal de Contêineres de Paranaguá (TCP), no Paraná" },
  { setor: "Portos e agro", empresa: "COFCO International", ativo: "Terminal STS11, no Porto de Santos, e tradings de grãos" },
  { setor: "Petróleo", empresa: "CNOOC e CNPC", ativo: "Participações em Libra (Mero) e em Búzios, no pré-sal" },
  { setor: "Automóveis", empresa: "BYD e GWM", ativo: "Fábricas de Camaçari (BA) e Iracemápolis (SP)" },
  { setor: "Tecnologia", empresa: "ByteDance (via Omnia)", ativo: "Data center em construção no Complexo do Pecém (CE)" },
];

const FAQ = [
  { q: "A China é a maior parceira comercial do Brasil?", a: "Sim. Desde 2009 a China é o principal parceiro comercial do Brasil. Em 2025, o comércio entre os dois países bateu o recorde de US$ 171 bilhões, mais que o dobro do registrado com os Estados Unidos, segundo o CEBC." },
  { q: "Quanto a China investiu no Brasil em 2025?", a: "Segundo o Conselho Empresarial Brasil-China, foram US$ 6,1 bilhões em 52 projetos espalhados por 20 estados. Com isso, o Brasil foi o país que mais recebeu investimentos chineses no mundo naquele ano, com cerca de 11% do total." },
  { q: "A China é dona de portos no Brasil?", a: "Empresas chinesas controlam ou operam terminais dentro de portos brasileiros, como o TCP, em Paranaguá (China Merchants Port), e o STS11, em Santos (COFCO). Os portos públicos continuam sendo da União; os terminais são concessões ou arrendamentos com prazo e regras da Antaq." },
  { q: "O Brasil faz parte da Nova Rota da Seda?", a: "Não formalmente. Em 2024 o governo brasileiro preferiu assinar acordos de \"sinergia\" entre os programas de investimento dos dois países, sem aderir oficialmente à iniciativa chinesa." },
  { q: "A ferrovia bioceânica até o Pacífico já está sendo construída?", a: "Não. Em julho de 2025, o Brasil e uma estatal ferroviária chinesa assinaram um memorando para estudar, por até cinco anos, a viabilidade de um corredor entre Lucas do Rio Verde (MT) e o porto de Chancay, no Peru. Não há obra nem data." },
  { q: "Como a influência chinesa afeta os meus investimentos?", a: "Ela pesa no preço das commodities, no dólar e nas ações de exportadoras como mineradoras, petroleiras e empresas do agro. Quando a economia chinesa desacelera, esses ativos costumam sofrer. Diversificar entre setores e moedas reduz essa dependência." },
];

const InfluenciaChinaBrasil2026 = () => {
  useEffect(() => {
    trackArticleRead(SLUG, TITLE, "invest");
  }, []);

  return (
    <article className="container py-8 max-w-4xl mx-auto">
      <BackNavigation category="invest" />
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CategoryBadge category="invest" size="lg" />
          <span className="px-3 py-1 bg-invest/20 text-invest rounded-full text-sm font-medium">Economia · Geopolítica · Investimentos</span>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-bold mt-4 mb-4">{TITLE}</h1>
        <p className="lead text-xl text-muted-foreground mb-4">
          Do celular no seu bolso à energia que chega na sua tomada, a China está em toda parte na economia brasileira. Ela compra a nossa soja, opera terminais nos nossos portos, controla linhas de transmissão, fabrica carros na Bahia e agora constrói um data center gigante no Ceará. Veja, com números oficiais, como essa influência foi construída ao longo de cinco décadas e o que ela significa para o seu dinheiro.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-2"><User className="h-4 w-4" />VICIO&lt;CODE&gt;</span>
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" />4 de Dezembro, 2026</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4" />18 min de leitura</span>
        </div>
        <ShareWhatsApp />
        <AuthorBio category="invest" />
      </header>

      <div className="relative rounded-2xl overflow-hidden mb-8 aspect-video">
        <img fetchPriority="high" loading="eager" decoding="async" width={1536} height={864} src={heroImg} alt="Porto brasileiro com guindastes vermelhos e navio de contêineres ao pôr do sol, linhas de transmissão, parques eólicos, um data center e um trem de carga cruzando plantações de soja" className="w-full h-full object-cover" />
      </div>

      <div className="prose prose-lg dark:prose-invert max-w-none">
        <div className="not-prose my-8 p-6 bg-gradient-to-br from-invest/10 to-background rounded-xl border border-invest/30">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-invest" />Resumo rápido</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Maior parceira comercial", "desde 2009"],
              ["Comércio bilateral em 2025", "US$ 171 bilhões (recorde)"],
              ["Exportações do Brasil à China (2025)", "cerca de US$ 100 bilhões"],
              ["Investimento chinês em 2025", "US$ 6,1 bi em 52 projetos"],
              ["Posição do Brasil em 2025", "1º destino do investimento chinês no mundo"],
              ["Setores líderes em 2025", "eletricidade e mineração"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-card/70 border border-border p-3">
                <p className="text-xs text-muted-foreground">{k}</p>
                <p className="font-bold text-invest">{v}</p>
              </div>
            ))}
          </div>
        </div>

        <p>Quando se fala em "influência da China no Brasil", muita gente pensa só nas lojas online de produtos baratos. Essa é a parte mais visível, mas é a menor. A presença chinesa na economia brasileira é feita de três camadas que se reforçam: o comércio, em que a China é de longe a maior compradora dos nossos produtos; os investimentos diretos, em que empresas chinesas compraram ou construíram usinas, linhas de energia, terminais portuários e fábricas; e o financiamento, com bancos chineses emprestando a empresas e projetos brasileiros.</p>
        <p>Entender essas três camadas ajuda a responder perguntas práticas. Por que o dólar e a Bolsa reagem quando sai um dado fraco da economia chinesa? Por que o preço do carro elétrico caiu tanto no Brasil? Por que a soja e o minério de ferro pesam tanto nas contas do país? E, principalmente, quais riscos e oportunidades isso cria para quem investe.</p>

        <AdLeaderboard />

        <h2 className="flex items-center gap-3"><Landmark className="h-7 w-7 text-invest" />Uma relação de 50 anos que mudou de tamanho</h2>
        <p>Brasil e China estabeleceram relações diplomáticas em 1974. Por décadas, o comércio entre os dois foi pequeno. A virada veio nos anos 2000, quando a China cresceu em ritmo acelerado, virou a "fábrica do mundo" e precisou de enormes quantidades de alimentos, minério e petróleo. O Brasil tinha exatamente isso para vender.</p>
        <p>Em 2009, em plena crise financeira global, a China ultrapassou os Estados Unidos e se tornou a maior parceira comercial do Brasil. Nunca mais saiu dessa posição. Segundo o Ministério das Relações Exteriores, a relação foi elevada a "Parceria Estratégica Global" em 2012 e, em 2024, durante a visita do presidente Xi Jinping a Brasília, passou a ser chamada de "Comunidade de Futuro Compartilhado Brasil-China por um Mundo mais Justo e um Planeta mais Sustentável".</p>

        <div className="not-prose my-8 rounded-xl border border-invest/30 bg-card/60 p-6">
          <p className="font-bold text-invest mb-4 flex items-center gap-2"><Calendar className="h-5 w-5" />Linha do tempo da presença chinesa no Brasil</p>
          <ol className="relative border-l-2 border-invest/40 ml-2 space-y-5">
            {TIMELINE.map((t) => (
              <li key={t.ano} className="pl-5">
                <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full bg-invest" />
                <p className="font-mono font-bold text-yellow-400">{t.ano}</p>
                <p className="text-sm text-foreground/90 leading-relaxed">{t.fato}</p>
              </li>
            ))}
          </ol>
        </div>

        <h2 className="flex items-center gap-3"><Scale className="h-7 w-7 text-invest" />O comércio: o que vendemos e o que compramos</h2>
        <p>Em 2025, a corrente de comércio entre Brasil e China, que é a soma das exportações e das importações, chegou ao recorde de US$ 171 bilhões, alta de 8,2% sobre 2024, segundo relatório do Conselho Empresarial Brasil-China (CEBC) antecipado pelo jornal O Globo. Para comparar: com os Estados Unidos, o segundo maior parceiro, o comércio foi de US$ 83 bilhões. A China movimenta com o Brasil mais que o dobro do que os americanos.</p>
        <p>As exportações brasileiras para a China ficaram em cerca de US$ 100 bilhões, o segundo maior valor da série histórica iniciada em 1997, atrás apenas dos US$ 104 bilhões de 2023. Pela diferença, as importações vindas da China ficaram em torno de US$ 71 bilhões. O Brasil, portanto, vende muito mais do que compra e tem um superávit grande com os chineses, algo que ajuda a segurar o dólar e as contas externas do país.</p>

        <div className="not-prose my-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-green-500/40 bg-green-500/5 p-5">
            <p className="font-bold text-green-400 mb-3">O que o Brasil vende à China</p>
            <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
              <li><strong>Soja:</strong> pouco mais de um terço de tudo o que exportamos para lá em 2025.</li>
              <li><strong>Minério de ferro:</strong> matéria-prima do aço chinês.</li>
              <li><strong>Petróleo bruto:</strong> em boa parte vindo do pré-sal.</li>
              <li><strong>Carnes:</strong> bovina, de frango e suína.</li>
              <li><strong>Celulose, açúcar, algodão e milho.</strong></li>
            </ul>
          </div>
          <div className="rounded-xl border border-red-500/40 bg-red-500/5 p-5">
            <p className="font-bold text-red-400 mb-3">O que o Brasil compra da China</p>
            <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
              <li><strong>Eletrônicos:</strong> celulares, computadores e componentes.</li>
              <li><strong>Máquinas e equipamentos</strong> para indústria e construção.</li>
              <li><strong>Painéis solares, baterias e inversores.</strong></li>
              <li><strong>Carros elétricos e híbridos</strong> e suas peças.</li>
              <li><strong>Químicos, fertilizantes, aço e têxteis.</strong></li>
            </ul>
          </div>
        </div>

        <p>O desenho é claro: o Brasil vende produtos básicos, de baixo valor agregado, e compra produtos industrializados e de tecnologia. Economistas chamam isso de "reprimarização" da pauta exportadora. Não é necessariamente ruim, porque o agro e a mineração brasileiros são muito competitivos, mas deixa o país exposto a uma única cliente e aos ciclos de preço das commodities.</p>
        <p>A guerra comercial entre Estados Unidos e China reforçou esse papel. Quando Washington e Pequim trocam tarifas, a China compra menos soja americana e mais soja brasileira. Isso já aconteceu em 2018 e voltou a acontecer nos últimos anos, e explica parte do recorde de 2025.</p>

        <h2 className="flex items-center gap-3"><ShoppingBag className="h-7 w-7 text-invest" />Os produtos chineses no seu dia a dia</h2>
        <p>É difícil passar um dia sem usar algo fabricado na China. A maior parte dos celulares, notebooks, TVs, eletrodomésticos e brinquedos vendidos no Brasil é feita lá, ou tem componentes chineses, mesmo quando a marca é coreana, americana ou brasileira. Marcas chinesas como Xiaomi, Realme e Honor ganharam espaço nas lojas, e fabricantes de eletrodomésticos como Midea e TCL viraram nomes conhecidos.</p>
        <p>O comércio eletrônico transfronteiriço levou isso a outro nível. Plataformas como Shein, AliExpress e Temu passaram a vender diretamente ao consumidor brasileiro, com preços muito baixos. A reação veio em 2024: com o programa Remessa Conforme, as compras internacionais de até US$ 50 passaram a pagar 20% de imposto de importação a partir de 1º de agosto daquele ano, além do ICMS estadual. A medida ficou conhecida como "taxa das blusinhas" e foi defendida pela indústria e pelo varejo nacionais, que reclamavam de concorrência desigual.</p>
        <p>Algumas dessas plataformas reagiram trazendo parte da operação para cá, com centros de distribuição e vendedores locais. É um padrão que se repete: primeiro a China exporta o produto, depois, quando o mercado cresce ou o imposto aumenta, passa a produzir ou operar dentro do Brasil.</p>

        <h3>Carros: o exemplo mais claro da nova fase</h3>
        <p>O setor automotivo é o melhor retrato dessa mudança. Marcas chinesas como BYD e GWM começaram importando carros elétricos e híbridos com preços agressivos e, em poucos anos, viraram líderes no segmento de eletrificados. Em seguida, compraram fábricas abandonadas por montadoras ocidentais.</p>
        <p>A BYD anunciou em 2023 um complexo industrial em Camaçari, na Bahia, no antigo terreno da Ford, que deixou de produzir no Brasil em 2021. O investimento anunciado foi de R$ 5,5 bilhões. A GWM comprou a antiga fábrica da Mercedes-Benz em Iracemápolis, no interior de São Paulo. Ao mesmo tempo, o governo brasileiro passou a subir gradualmente o imposto de importação dos eletrificados, que chegou a 35% em julho de 2026, para estimular a produção local. Explicamos o efeito disso no preço dos carros usados em um <a href="/post/carros-combustao-queda-precos-eletricos-chineses-2026" className="text-invest underline">artigo sobre a queda dos carros a combustão</a>.</p>

        <AdInArticle />

        <h2 className="flex items-center gap-3"><Factory className="h-7 w-7 text-invest" />Investimentos: o Brasil virou o destino número 1</h2>
        <p>O CEBC acompanha os investimentos chineses no Brasil desde 2007 e publica um relatório por ano. A edição mais recente, divulgada em 7 de maio de 2026, trouxe um dado histórico: em 2025, o Brasil foi o país que mais recebeu investimentos chineses no mundo. Foram US$ 6,1 bilhões em 52 projetos, distribuídos por 20 estados, um crescimento de 45% em valor e de 33% em número de projetos sobre 2024. O Brasil respondeu por cerca de 11% de tudo o que a China investiu no exterior naquele ano.</p>
        <p>Os setores que puxaram o resultado foram eletricidade, com US$ 1,79 bilhão, em especial energia solar, eólica e transmissão, e mineração, que mais que triplicou e somou US$ 1,76 bilhão. Logo atrás vem a mobilidade elétrica, com as fábricas de carros e baterias. Não é a primeira vez que o Brasil lidera: o CEBC já tinha registrado o país como principal destino em 2021.</p>
        <p>Vale entender a diferença entre duas fases. Até meados da década passada, a China entrava principalmente comprando empresas e ativos que já existiam, como usinas e concessões. Mais recentemente, ganhou peso o investimento "greenfield", que é construir algo novo do zero, como fábricas, parques solares e data centers. Esse tipo de investimento gera mais empregos durante a obra, mas também cria laços de longo prazo.</p>

        <div className="not-prose my-8 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-invest/15 text-left">
              <tr><th className="p-3">Setor</th><th className="p-3">Empresa chinesa</th><th className="p-3">Ativos no Brasil</th></tr>
            </thead>
            <tbody>
              {ATIVOS.map((a) => (
                <tr key={a.empresa} className="border-t border-border">
                  <td className="p-3 font-semibold text-invest">{a.setor}</td>
                  <td className="p-3">{a.empresa}</td>
                  <td className="p-3 text-foreground/90">{a.ativo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="flex items-center gap-3"><Anchor className="h-7 w-7 text-invest" />Portos: a porta de saída da soja</h2>
        <p>Se a China compra soja, minério e carne, faz sentido querer influência sobre o caminho que esses produtos percorrem até o navio. Por isso os portos estão entre os ativos mais estratégicos da presença chinesa.</p>
        <p>O caso mais conhecido é o do <strong>Terminal de Contêineres de Paranaguá (TCP)</strong>, no Paraná. Em 2017, a China Merchants Port, uma das maiores operadoras portuárias do mundo, anunciou a compra de 90% do terminal, negócio concluído no início de 2018. O TCP é um dos principais terminais de contêineres do Sul do país e escoa carnes congeladas, madeira e produtos industrializados.</p>
        <p>No Porto de Santos, o maior da América Latina, a trading estatal <strong>COFCO International</strong> venceu em 2022 o leilão de arrendamento do terminal STS11, dedicado a granéis sólidos como soja, milho e açúcar. A COFCO já era uma das grandes compradoras de grãos no Brasil depois de adquirir as operações da Nidera e da Noble Agri na década passada, e passou a controlar também parte da logística de exportação.</p>
        <p>Há um ponto que costuma gerar confusão: os portos públicos brasileiros não foram "vendidos" à China. Eles continuam sendo da União. O que empresas chinesas têm são terminais dentro desses portos, operados por concessão ou arrendamento, com prazo definido, regras da Agência Nacional de Transportes Aquaviários (Antaq) e obrigação de investimento. É o mesmo modelo usado por operadoras de outros países, como europeias e árabes.</p>
        <p>Fora do Brasil, mas com impacto direto aqui, está o <strong>porto de Chancay</strong>, no Peru, inaugurado em novembro de 2024 e controlado pela estatal chinesa Cosco Shipping. Ele encurta a viagem de navios entre a América do Sul e a Ásia pelo Pacífico e está no centro do projeto de ferrovia bioceânica, que explicamos mais abaixo.</p>

        <h2 className="flex items-center gap-3"><Zap className="h-7 w-7 text-invest" />Energia: onde a China é mais forte</h2>
        <p>Nenhum setor recebeu tanto dinheiro chinês quanto o elétrico. Hoje, empresas chinesas estão entre os maiores grupos de geração, transmissão e distribuição de energia do país. Isso significa que uma parte relevante da eletricidade que chega à sua casa passa por ativos controlados por estatais chinesas.</p>

        <div className="not-prose my-8 grid gap-4 md:grid-cols-3">
          {[
            { nome: "State Grid", cor: "text-sky-400 border-sky-400/40 bg-sky-400/5", txt: "Maior empresa elétrica do mundo. Chegou em 2010, construiu as linhas de ±800 kV que levam a energia de Belo Monte (PA) ao Sudeste, de cerca de 2 mil e 2,5 mil km, e comprou o controle da CPFL em 2017." },
            { nome: "China Three Gorges", cor: "text-emerald-400 border-emerald-400/40 bg-emerald-400/5", txt: "Dona da maior hidrelétrica do mundo, na China. No Brasil, assumiu em 2016 as usinas de Jupiá e Ilha Solteira, no rio Paraná, após leilão de 2015, e comprou os ativos da Duke Energy no país." },
            { nome: "SPIC", cor: "text-yellow-400 border-yellow-400/40 bg-yellow-400/5", txt: "Venceu em 2017 o leilão da hidrelétrica de São Simão, na divisa de Minas Gerais e Goiás, por cerca de R$ 7,2 bilhões, e depois ampliou a atuação em energia eólica e solar." },
          ].map((e) => (
            <div key={e.nome} className={`rounded-xl border p-5 ${e.cor}`}>
              <p className="font-display text-lg font-bold mb-2">{e.nome}</p>
              <p className="text-sm text-foreground/90 leading-relaxed">{e.txt}</p>
            </div>
          ))}
        </div>

        <p>As linhas de transmissão de Belo Monte são um bom exemplo da tecnologia que veio junto com o capital. A corrente contínua em ultra-alta tensão permite levar energia por milhares de quilômetros com poucas perdas, e a State Grid é uma das poucas empresas no mundo com experiência nessa técnica. A primeira linha, entre Xingu (PA) e Estreito (MG), entrou em operação em 2017; a segunda, até o Rio de Janeiro, em 2019.</p>
        <p>A transição energética abriu uma nova frente. A grande maioria dos painéis solares instalados em telhados e usinas brasileiras é importada da China, que domina a cadeia global de produção do setor. Empresas chinesas também fornecem turbinas eólicas, baterias e inversores, e investem diretamente em parques solares e eólicos, especialmente no Nordeste. Para o consumidor, isso ajudou a baratear a energia solar e a popularizar a geração própria.</p>
        <p>Para o país, o efeito é duplo. De um lado, capital e tecnologia para expandir a rede e as renováveis. Do outro, uma dependência crescente de equipamentos e de investidores de um único país em um setor que é considerado estratégico para a segurança nacional.</p>

        <AdRectangle />

        <h2 className="flex items-center gap-3"><TrainFront className="h-7 w-7 text-invest" />Ferrovias, rodovias e pontes: muito projeto, menos obra</h2>
        <p>Infraestrutura de transporte é a área em que existe mais distância entre anúncio e realidade. Ao longo dos anos, vários projetos com participação chinesa foram anunciados e não saíram do papel. Por isso, é importante separar o que existe do que ainda é estudo.</p>
        <p><strong>O que existe:</strong> a China Communications Construction Company (CCCC), uma das maiores construtoras do mundo, comprou em 2016 o controle da empresa de engenharia brasileira Concremat e participa de projetos de infraestrutura no país. A CCCC também integra o consórcio vencedor da concessão da ponte entre Salvador e a Ilha de Itaparica, na Bahia, um projeto de longa data cuja construção ainda depende de etapas de licenciamento e financiamento. Fabricantes chinesas também fornecem trens e vagões para sistemas de metrô e trens urbanos em algumas cidades brasileiras.</p>
        <p><strong>O que ainda é estudo:</strong> em 7 de julho de 2025, o Ministério dos Transportes, por meio da estatal Infra S.A., assinou um memorando de entendimento com o instituto de planejamento da China State Railway Group, a maior empresa ferroviária pública do mundo. O acordo prevê estudos de viabilidade, por até cinco anos, de um corredor ferroviário que ligaria Lucas do Rio Verde, no Mato Grosso, ao porto de Chancay, no Peru, atravessando a Cordilheira dos Andes. A Agência iNFRA destacou que o traçado não tem data para sair do papel e enfrenta enormes desafios de engenharia.</p>
        <p>A ideia de uma ferrovia bioceânica não é nova: um projeto parecido foi discutido entre Brasil, Peru e China em 2015 e não avançou. A diferença agora é a existência do porto de Chancay em operação. Para o agro do Centro-Oeste, uma saída pelo Pacífico encurtaria a viagem até a Ásia, mas o custo de cruzar os Andes pode tornar a obra inviável.</p>
        <p>Nas rodovias, a participação chinesa direta em concessões ainda é pequena, quando comparada à de grupos brasileiros, europeus e de fundos de investimento. Empresas chinesas aparecem mais como fornecedoras de máquinas pesadas e como construtoras em consórcios do que como donas de estradas.</p>

        <h2 className="flex items-center gap-3"><Cpu className="h-7 w-7 text-invest" />Data centers e tecnologia: a nova fronteira</h2>
        <p>O movimento mais recente, e talvez o mais estratégico, é o da tecnologia. Em dezembro de 2025, o TikTok anunciou que a ByteDance, sua dona, vai construir no Brasil seu primeiro data center na América Latina, no Complexo do Pecém, no Ceará, a cerca de 60 km de Fortaleza. O projeto é feito em parceria com a desenvolvedora brasileira Omnia, responsável pela infraestrutura, e com a Casa dos Ventos, que vai construir parques eólicos dedicados para abastecer o complexo com energia renovável.</p>
        <p>A primeira fase terá capacidade de 300 megawatts e, quando concluída, será o maior data center da ByteDance fora da China. Os valores divulgados variam bastante conforme a fase e a fonte: a Bloomberg falou em R$ 200 bilhões para o complexo completo, enquanto relatos posteriores citam cerca de US$ 10 bilhões para a primeira fase. Em novembro de 2026, a Exame informou que a empresa já procura uma desenvolvedora para uma segunda fase e estuda outra instalação voltada apenas a clientes brasileiros.</p>
        <p>O projeto não está livre de problemas. Ele enfrenta uma ação judicial por falta de consulta a comunidades indígenas e questionamentos sobre o licenciamento ambiental. E, em 3 de dezembro de 2026, O Globo e a Bloomberg noticiaram que bancos como Bank of China, ICBC, BNP Paribas, Citigroup e Santander reavaliam um empréstimo de US$ 1,2 bilhão para a obra, por causa de novas restrições dos Estados Unidos à exportação de chips de inteligência artificial. Segundo a reportagem, as obras seguem normalmente.</p>
        <p>O caso mostra como a disputa tecnológica entre EUA e China chega ao Brasil. Data centers precisam de chips avançados, a maioria projetados por empresas americanas, e o Brasil está tentando atrair esses investimentos com um regime especial de incentivos, o Redata, ainda em regulamentação. Ficar no meio da disputa pode render investimento, mas também expõe o país a pressões dos dois lados.</p>
        <p>Antes dos data centers, a disputa já tinha aparecido no 5G. No leilão de 2021, o Brasil decidiu não proibir equipamentos da Huawei, apesar da pressão do governo americano. A Huawei fornece equipamentos de rede às grandes operadoras há anos e é uma das principais fornecedoras de infraestrutura de telecomunicações do país.</p>

        <h2 className="flex items-center gap-3"><Pickaxe className="h-7 w-7 text-invest" />Mineração, petróleo e agronegócio</h2>
        <p>Em 2025, a mineração virou o setor que mais cresceu entre os investimentos chineses no Brasil, segundo o CEBC, com aquisições de empresas e projetos. O interesse vai além do minério de ferro e inclui os chamados minerais críticos, usados em baterias e na transição energética, como lítio, níquel e terras raras. O Brasil tem algumas das maiores reservas desses minerais no mundo, o que o coloca no centro de uma disputa global por matéria-prima.</p>
        <p>No petróleo, a relação começou com crédito. Em 2009, o China Development Bank emprestou US$ 10 bilhões à Petrobras, com pagamento atrelado ao fornecimento de petróleo, e houve novos empréstimos nos anos seguintes. Em 2013, as estatais CNOOC e CNPC entraram com 10% cada no consórcio vencedor do campo de Libra, hoje conhecido como Mero, no pré-sal. Depois, também ganharam participação no campo de Búzios, um dos maiores do mundo em águas profundas.</p>
        <p>No agronegócio, além da COFCO, a China é a principal compradora da soja e uma das maiores da carne brasileira. Isso dá a Pequim um poder grande sobre o setor: a habilitação de frigoríficos para exportar à China, por exemplo, é decidida pelas autoridades sanitárias chinesas e pode mudar o resultado de uma empresa de um trimestre para o outro.</p>

        <h2 className="flex items-center gap-3"><Wallet className="h-7 w-7 text-invest" />Financiamento: bancos chineses, BRICS e o yuan</h2>
        <p>A terceira camada da influência chinesa é o dinheiro emprestado. Grandes bancos estatais chineses, como Bank of China, ICBC, China Construction Bank e Bank of Communications, têm operações no Brasil. O Bank of Communications, por exemplo, comprou o controle do banco BBM, que virou BOCOM BBM. Esses bancos financiam empresas chinesas que atuam aqui e também companhias brasileiras com negócios com a China.</p>
        <p>No plano multilateral, há o Novo Banco de Desenvolvimento (NDB), conhecido como "banco do BRICS", com sede em Xangai e criado por Brasil, Rússia, Índia, China e África do Sul. Ele financia projetos de infraestrutura e energia em países membros, inclusive no Brasil, e é presidido pela ex-presidente Dilma Rousseff desde 2023.</p>
        <p>Outro movimento é o uso de moedas locais. Em 2023, Brasil e China anunciaram medidas para facilitar o comércio direto em reais e yuans, sem passar pelo dólar, com bancos chineses atuando como câmaras de compensação de yuan no Brasil. Na prática, a maior parte do comércio ainda é feita em dólar, mas a opção existe e reduz custos para algumas empresas. Para o investidor comum, não muda nada no curto prazo: o dólar continua sendo a principal referência.</p>

        <h2 className="flex items-center gap-3"><AlertTriangle className="h-7 w-7 text-invest" />Benefícios e riscos para o Brasil</h2>
        <div className="not-prose my-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-green-500/40 bg-green-500/5 p-5">
            <p className="font-bold text-green-400 mb-3">Benefícios</p>
            <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
              <li>Um comprador gigante e estável para o agro e a mineração.</li>
              <li>Superávit comercial que ajuda as contas externas e o câmbio.</li>
              <li>Capital para energia, portos e tecnologia que o país não teria sozinho.</li>
              <li>Produtos e equipamentos mais baratos, como painéis solares.</li>
              <li>Fábricas reabertas e empregos, como em Camaçari.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-red-500/40 bg-red-500/5 p-5">
            <p className="font-bold text-red-400 mb-3">Riscos</p>
            <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
              <li>Dependência de uma única cliente para as exportações.</li>
              <li>Concorrência que pressiona a indústria nacional.</li>
              <li>Ativos estratégicos, como energia, nas mãos de estatais estrangeiras.</li>
              <li>Pressão dos EUA em uma disputa tecnológica e comercial.</li>
              <li>Exposição ao ritmo da economia chinesa e ao preço das commodities.</li>
            </ul>
          </div>
        </div>
        <p>A indústria brasileira é a que mais sente a concorrência. Setores como aço, têxteis, calçados, químicos e máquinas reclamam há anos de produtos chineses vendidos abaixo do custo, e o governo brasileiro já aplicou medidas antidumping e aumentou tarifas de importação de alguns itens, como o aço. Ao mesmo tempo, muitas fábricas brasileiras dependem de peças e insumos chineses para funcionar. O resultado é uma relação de ganha e perde ao mesmo tempo, que varia muito de setor para setor.</p>
        <p>Do ponto de vista geopolítico, o Brasil tem tentado manter uma posição de equilíbrio: aprofundar os laços econômicos com a China sem romper com os Estados Unidos e a Europa. A decisão de não aderir formalmente à Nova Rota da Seda, preferindo acordos de "sinergia" entre programas de investimento, é um exemplo dessa estratégia.</p>

        <h2 className="flex items-center gap-3"><PiggyBank className="h-7 w-7 text-invest" />O que tudo isso muda para o seu bolso e seus investimentos</h2>
        <p>Mesmo que você nunca compre uma ação chinesa, a China já influencia o seu patrimônio. Veja os principais canais:</p>
        <ul>
          <li><strong>Commodities e Bolsa:</strong> boa parte do Ibovespa é formada por empresas que vendem para a China, como mineradoras, petroleiras, siderúrgicas, frigoríficos e produtoras de celulose. Quando a economia chinesa desacelera, a demanda e o preço de minério e petróleo caem, e essas ações costumam cair junto.</li>
          <li><strong>Dólar:</strong> exportar muito para a China traz dólares para o Brasil. Notícias boas sobre a demanda chinesa tendem a fortalecer o real; notícias ruins, a enfraquecê-lo.</li>
          <li><strong>Inflação e preços:</strong> produtos chineses baratos ajudam a segurar a inflação de eletrônicos, roupas e equipamentos. Mudanças em tarifas, como a "taxa das blusinhas", afetam diretamente o preço que você paga.</li>
          <li><strong>Energia:</strong> painéis solares mais baratos reduziram o tempo de retorno de quem instala geração própria.</li>
          <li><strong>Carros:</strong> a chegada dos elétricos chineses mexeu com os preços dos carros novos e usados.</li>
        </ul>
        <p>Para o investidor, a lição principal é a diversificação. Uma carteira concentrada em exportadoras de commodities é, na prática, uma aposta na economia chinesa. Distribuir o patrimônio entre renda fixa, empresas voltadas ao mercado interno e ativos no exterior reduz essa dependência. Quem quiser exposição direta à China pode encontrar fundos e ETFs internacionais, mas eles têm riscos próprios, como regulação, câmbio e tensões geopolíticas. Explicamos os cuidados e a tributação de ativos no exterior no <a href="/post/investimentos-exterior-imposto-renda-2026" className="text-invest underline">guia de investimentos no exterior</a>.</p>
        <div className="not-prose my-6 rounded-xl border border-yellow-400/40 bg-yellow-400/5 p-6">
          <p className="font-bold text-yellow-400 mb-3">Indicadores da China para acompanhar</p>
          <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
            <li><strong>PIB trimestral da China:</strong> mostra o ritmo da economia.</li>
            <li><strong>PMI industrial:</strong> termômetro da atividade das fábricas chinesas.</li>
            <li><strong>Preço do minério de ferro:</strong> afeta diretamente mineradoras e siderúrgicas.</li>
            <li><strong>Balança comercial Brasil-China:</strong> divulgada mensalmente pelo governo brasileiro.</li>
            <li><strong>Notícias sobre tarifas EUA-China:</strong> mudam a demanda por produtos brasileiros.</li>
          </ul>
        </div>

        <h2>O que esperar daqui para frente</h2>
        <p>A tendência dos últimos anos aponta para uma presença chinesa cada vez mais ligada à transição energética e à tecnologia: renováveis, transmissão, minerais críticos, carros elétricos, baterias e data centers. São setores com grande demanda futura e em que o Brasil tem vantagens naturais, como energia limpa abundante e reservas minerais.</p>
        <p>Ao mesmo tempo, o cenário internacional pode mudar o ritmo. As restrições americanas a chips já afetam o financiamento do data center do Pecém, e uma desaceleração mais forte da economia chinesa reduziria a demanda por commodities. Para o Brasil, o desafio é aproveitar o capital e o mercado chineses sem abrir mão de regras claras, de concorrência justa para a indústria nacional e de relações equilibradas com outros parceiros.</p>

        <h2 className="flex items-center gap-3"><HelpCircle className="h-7 w-7 text-invest" />Perguntas frequentes</h2>
        <div className="not-prose grid gap-4 my-6">
          {FAQ.map((f) => (
            <div key={f.q} className="rounded-xl border border-border bg-card/60 p-5">
              <p className="font-bold text-invest mb-2">{f.q}</p>
              <p className="text-sm text-foreground/90 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>

        <div className="not-prose mt-8 p-4 bg-secondary rounded-xl text-sm text-muted-foreground flex items-start gap-3"><AlertTriangle className="h-5 w-5 text-invest shrink-0 mt-0.5" /><span><strong>Aviso:</strong> conteúdo educativo, sem recomendação de compra ou venda de ativos. Os números de comércio e investimento vêm do CEBC, do governo federal e da imprensa especializada, e podem ser revisados. Valores de projetos em andamento, como o data center do Pecém, mudam conforme a fase e a fonte.</span></div>
      </div>

      <EditorialTake category="invest" title="Análise do Marcos: a China já está na sua carteira, queira você ou não">
        <p>O dado que mais me impressionou foi o de 2025: o Brasil foi o país que mais recebeu investimento chinês no planeta. Isso muda a conversa. A China deixou de ser só a cliente que compra nossa soja e virou dona de uma parte da infraestrutura que faz o país funcionar, da linha de transmissão ao terminal do porto.</p>
        <p>Não vejo isso como algo bom ou ruim por si só. O capital chinês financiou obras que o Brasil não conseguiria bancar sozinho, e a concorrência barateou produtos que usamos todo dia. Mas dependência tem preço. Quando a economia chinesa espirra, a nossa Bolsa pega gripe, e muita gente nem percebe que a carteira está concentrada nessa aposta.</p>
        <p>Minha recomendação é olhar a sua carteira com essa lente. Se metade dela está em mineradora, petroleira e frigorífico, você está muito mais exposto à China do que imagina. Diversificar entre setores e moedas não é falta de confiança no Brasil; é só não colocar todo o patrimônio no humor de um único comprador.</p>
      </EditorialTake>
      <ArticleSources category="invest" sources={[
        { title: "Investimentos Chineses no Brasil – 2025: Mineração, Mobilidade Elétrica e Renováveis", url: "https://www.cebc.org.br/investimentos-chineses-no-brasil/", publisher: "Conselho Empresarial Brasil-China (CEBC)", accessedAt: "Dezembro 2026" },
        { title: "Brasil lidera atração de investimentos chineses no mundo em 2025, aponta estudo do CEBC", url: "https://exame.com/brasil/brasil-lidera-atracao-de-investimentos-chineses-no-mundo-em-2025-aponta-estudo-do-cebc/", publisher: "Exame", accessedAt: "Dezembro 2026" },
        { title: "Comércio do Brasil com a China bate recorde e supera US$ 170 bi", url: "https://oglobo.globo.com/economia/noticia/2026/01/13/comercio-do-brasil-com-a-china-bate-recorde-e-supera-us-170-bi-mais-que-o-dobro-do-negociado-com-os-eua.ghtml", publisher: "O Globo", accessedAt: "Dezembro 2026" },
        { title: "República Popular da China — relações bilaterais", url: "https://www.gov.br/mre/pt-br/assuntos/relacoes-bilaterais/todos-os-paises/republica-popular-da-china", publisher: "Ministério das Relações Exteriores", accessedAt: "Dezembro 2026" },
        { title: "Brasil e China firmam parceria estratégica para integração ferroviária continental", url: "https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2025/07/copy_of_brasil-e-china-firmam-parceria-estrategica-para-integracao-ferroviaria-continental", publisher: "Secom — Governo Federal", accessedAt: "Dezembro 2026" },
        { title: "Brasil e China assinam acordo de 5 anos para estudar ferrovia entre Chancay e Mato Grosso", url: "https://agenciainfra.com/blog/brasil-e-china-assinam-acordo-de-5-anos-para-estudar-viabilidade-de-ferrovia-entre-chancay-no-peru-e-mato-grosso/", publisher: "Agência iNFRA", accessedAt: "Dezembro 2026" },
        { title: "TikTok vai investir R$ 200 bi em data center no Brasil", url: "https://www.bloomberg.com/news/articles/2025-12-03/tiktok-vai-investir-r-200-bi-em-data-center-no-brasil", publisher: "Bloomberg", accessedAt: "Dezembro 2026" },
        { title: "ByteDance, dona do TikTok, estuda ampliar operação de data centers no Brasil", url: "https://exame.com/inteligencia-artificial/bytedance-dona-do-tiktok-estuda-ampliar-operacao-de-data-centers-no-brasil/", publisher: "Exame", accessedAt: "Dezembro 2026" },
        { title: "Restrições dos EUA a chips de IA ameaçam financiamento de data center do TikTok no Ceará", url: "https://oglobo.globo.com/economia/tecnologia/noticia/2026/12/03/restricoes-dos-eua-a-chips-de-ia-ameacam-financiamento-de-data-center-do-tiktok-no-ceara.ghtml", publisher: "O Globo / Bloomberg", accessedAt: "Dezembro 2026" },
      ]} />
      <RelatedPosts currentSlug={SLUG} />
      <CommentSection postId={SLUG} postTitle={TITLE} category="invest" />
    </article>
  );
};

export default InfluenciaChinaBrasil2026;
