import { Link } from "react-router-dom";
import DynamicSEO from "@/components/DynamicSEO";

const PrivacyPolicyPage = () => {
  return (
    <>
      <DynamicSEO />
      <div className="container py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
          Política de <span className="text-gradient">Privacidade</span>
        </h1>
        <p className="text-muted-foreground mb-8">
          Última atualização: 10 de dezembro de 2026
        </p>

        <div className="prose prose-lg dark:prose-invert">
          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">1. Introdução</h2>
            <p className="text-muted-foreground mb-4">
              O VICIO&lt;CODE&gt; valoriza a privacidade dos seus visitantes e usuários registrados. Esta Política de Privacidade 
              explica quais informações coletamos, como as utilizamos e quais são seus direitos 
              em relação aos seus dados pessoais — tanto no site quanto no aplicativo (PWA).
            </p>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">2. Dados Coletados</h2>
            <p className="text-muted-foreground mb-4">
              Podemos coletar os seguintes tipos de informações:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>
                <strong>Dados de navegação:</strong> endereço IP, tipo de navegador, páginas visitadas, 
                tempo de permanência e dados de interação com o site e o app.
              </li>
              <li>
                <strong>Cookies e armazenamento local:</strong> utilizamos cookies e localStorage para melhorar sua experiência, 
                salvar preferências (tema, cor de destaque, tamanho de fonte), rastrear posts visualizados 
                e personalizar conteúdo.
              </li>
              <li>
                <strong>Dados de conta:</strong> ao criar uma conta, coletamos seu e-mail, nome e apelido (nickname). 
                Opcionalmente, você pode fornecer uma foto de perfil (avatar).
              </li>
              <li>
                <strong>Dados de comentários:</strong> ao comentar em artigos, armazenamos o conteúdo do comentário, 
                seu nome de exibição (apelido) e a data do comentário, vinculados à sua conta.
              </li>
              <li>
                <strong>Dados de personalização:</strong> para usuários logados, rastreamos localmente os posts visualizados 
                para oferecer recomendações personalizadas de conteúdo que você ainda não leu.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">3. Uso dos Dados</h2>
            <p className="text-muted-foreground mb-4">
              Os dados coletados são utilizados para:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Gerenciar sua conta e autenticação no site e app</li>
              <li>Exibir seu apelido e avatar nos comentários</li>
              <li>Personalizar a experiência de navegação (tema, cor, fonte)</li>
              <li>Recomendar artigos relacionados que você ainda não leu</li>
              <li>Moderar comentários para manter um ambiente seguro</li>
              <li>Exibir anúncios personalizados através de parceiros de publicidade</li>
              <li>Analisar métricas de uso para aprimorar o site e o app</li>
              <li>Responder a solicitações ou dúvidas enviadas por você</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">4. Cookies, LocalStorage e Tecnologias de Rastreamento</h2>
            <p className="text-muted-foreground mb-4">
              Utilizamos cookies e tecnologias similares para:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>
                <strong>Cookies essenciais:</strong> necessários para o funcionamento básico do site, 
                autenticação e sessão do usuário.
              </li>
              <li>
                <strong>LocalStorage:</strong> armazenamento local usado para salvar preferências de tema, 
                cor de destaque, tamanho de fonte, consentimento de cookies, e histórico de posts visualizados 
                (vinculado ao ID do usuário para quem está logado).
              </li>
              <li>
                <strong>Cookies de análise:</strong> nos ajudam a entender como os visitantes 
                interagem com o site (ex: Google Analytics).
              </li>
              <li>
                <strong>Cookies de publicidade:</strong> usados para exibir anúncios relevantes 
                aos seus interesses (ex: Google AdSense).
              </li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Você pode gerenciar suas preferências em “Configurar cookies”, no rodapé, ou através das configurações do seu navegador. Sua escolha fica salva por 6 meses após recusar e 12 meses após aceitar. 
              Dados salvos no localStorage podem ser limpos nas configurações do navegador ou na página de 
              configurações do site.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">4.1 Publicidade do Google e cookies de terceiros</h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Fornecedores terceiros, incluindo o Google, usam cookies para veicular anúncios com base nas visitas anteriores do usuário a este site ou a outros sites.</li>
              <li>Com o uso de cookies de publicidade, o Google e os parceiros dele podem veicular anúncios para você com base nas suas visitas a este site e/ou a outros sites na Internet.</li>
              <li>Você pode desativar a publicidade personalizada nas{" "}
                <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Configurações de anúncios do Google</a>. Também é possível desativar cookies de fornecedores terceiros em{" "}
                <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.aboutads.info</a>.</li>
              <li>Saiba como o Google usa os dados em{" "}
                <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">policies.google.com/technologies/partner-sites</a>.</li>
              <li>Antes da sua escolha, os cookies opcionais permanecem negados. Você pode autorizar análise e publicidade separadamente em “Configurar cookies”, no rodapé. A recusa é enviada ao Google pelo Consent Mode; ela não equivale a impedir toda comunicação técnica com o Google depois que você já autorizou o carregamento.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">4.2 Medição de visitas e hospedagem</h2>
            <p className="text-muted-foreground mb-4">O Google Analytics recebe dados de navegação quando você autoriza análise no banner, incluindo páginas visitadas e características do navegador. A Hostinger hospeda o site principal e armazena os dados de contas, comentários e newsletter.</p>
            <p className="text-muted-foreground mb-4">Nas versões hospedadas pela Lovable, a análise de visitas não usa cookies, não grava dados no seu dispositivo, não mantém endereços IP e não identifica visitantes. A Lovable coleta esses dados para nós. A <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Política de Privacidade da Lovable</a> explica como são tratados.</p>
            <p className="text-muted-foreground mb-4">Essa medição registra páginas visitadas, origem das visitas, país, navegador, sistema operacional e tipo de dispositivo, tempo no site, velocidade de carregamento e erros. Os cliques são registrados após aceitar análise; o sinal Global Privacy Control impede esse registro. Dados detalhados ficam por 90 dias e resumos diários por um ano.</p>
            <p className="text-muted-foreground mb-4">Estatísticas básicas de visitas são contadas para todos os visitantes dessas versões, qualquer que seja a escolha no banner: páginas visitadas, tempo na página, velocidade e erros. Isso não usa cookies e não identifica você.</p>
            <p className="text-muted-foreground">A hospedagem da Lovable define um cookie estritamente necessário para garantir que todas as páginas carregadas venham da mesma versão do site. Ele não contém informações sobre você e expira em até 7 dias.</p>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">5. Armazenamento e Segurança dos Dados</h2>
            <p className="text-muted-foreground mb-4">
              Os dados da sua conta, perfil e comentários são armazenados de forma segura em nosso banco de dados 
              na Hostinger, com acesso autorizado pelo servidor. As regras de acesso incluem:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Apenas você pode editar seu próprio perfil</li>
              <li>Apenas você pode excluir seus próprios comentários</li>
              <li>Senhas são gerenciadas de forma segura pelo sistema de autenticação</li>
              <li>Avatares são armazenados no servidor da Hostinger e exibidos publicamente com seu perfil</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">6. Compartilhamento de Dados</h2>
            <p className="text-muted-foreground mb-4">
              Podemos compartilhar seus dados com:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>
                <strong>Parceiros de publicidade:</strong> como Google AdSense, para exibição 
                de anúncios personalizados.
              </li>
              <li>
                <strong>Ferramentas de análise:</strong> como Google Analytics, para análise 
                de tráfego e comportamento dos usuários.
              </li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Não vendemos suas informações pessoais a terceiros. Seus comentários são visíveis 
              publicamente com o apelido que você escolheu.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">7. Seus Direitos</h2>
            <p className="text-muted-foreground mb-4">
              De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem direito a:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Acessar os dados que temos sobre você</li>
              <li>Solicitar a correção de dados incorretos</li>
              <li>Solicitar a exclusão dos seus dados e conta</li>
              <li>Revogar o consentimento para o uso de cookies</li>
              <li>Excluir seus comentários a qualquer momento</li>
              <li>Alterar seu apelido, nome e avatar nas configurações da conta</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">9. Newsletter</h2>
            <p className="text-muted-foreground mb-4">
              Ao se inscrever na newsletter do VICIO&lt;CODE&gt;, você consente com o seguinte uso dos seus dados:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>
                <strong>Dados coletados:</strong> seu endereço de e-mail e, opcionalmente, as categorias de interesse 
                escolhidas (Inteligência Artificial, Finanças, Mundo Geek, Mundo Otaku).
              </li>
              <li>
                <strong>Finalidade:</strong> envio periódico (geralmente semanal) de uma seleção dos melhores artigos 
                publicados no site, alinhados às suas preferências de categorias.
              </li>
              <li>
                <strong>Armazenamento:</strong> seu e-mail é armazenado no banco MySQL da Hostinger. A lista de inscritos não é disponibilizada publicamente.
              </li>
              <li>
                <strong>Compartilhamento:</strong> não compartilhamos, vendemos ou cedemos seu e-mail a terceiros. 
                Os envios são realizados exclusivamente pela equipe do VICIO&lt;CODE&gt;.
              </li>
              <li>
                <strong>Cancelamento:</strong> você pode cancelar a inscrição a qualquer momento clicando no link 
                de descadastramento presente em cada e-mail enviado, ou solicitando a remoção pela nossa 
                <Link to="/contato" className="text-primary hover:underline"> página de contato</Link>.
              </li>
              <li>
                <strong>Sem spam:</strong> garantimos que não enviaremos conteúdo promocional de terceiros 
                nem mensagens não solicitadas.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">10. Aplicativo (PWA)</h2>
            <p className="text-muted-foreground mb-4">
              O VICIO&lt;CODE&gt; está disponível como Progressive Web App (PWA). O app utiliza 
              as mesmas políticas de privacidade e coleta de dados descritas acima. Funcionalidades 
              adicionais do app incluem notificações de atualização e acesso offline a conteúdo 
              previamente carregado.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">11. Contato</h2>
            <p className="text-muted-foreground">
              Se você tiver dúvidas sobre esta Política de Privacidade, entre em contato 
              através da nossa <Link to="/contato" className="text-primary hover:underline">página de contato</Link> ou 
              das nossas redes sociais.
            </p>
          </section>

          <div className="mt-12 pt-6 border-t border-border">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
            >
              ← Voltar para a página inicial
            </Link>
          </div>
        </div>
      </div>
    </div>
  </>  
  );
};

export default PrivacyPolicyPage;
