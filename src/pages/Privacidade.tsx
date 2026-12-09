import { LegalPage } from "@/components/legal/LegalPage";

export default function Privacidade() {
  return (
    <LegalPage title="Política de Privacidade" updated="8 de dezembro de 2026">
      <p>Esta Política explica quais dados o MecTechPro coleta, por que e quais são seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD – Lei 13.709/2018).</p>

      <h2>1. Dados que coletamos</h2>
      <ul>
        <li><strong>Conta:</strong> nome, e-mail e senha (guardada de forma criptografada).</li>
        <li><strong>Uso do serviço:</strong> diagnósticos, mensagens enviadas à IA, dados de veículo informados (marca, modelo, ano), favoritos e histórico de buscas.</li>
        <li><strong>Fotos:</strong> imagens enviadas ao Scanner OCR ou ao chat de diagnóstico.</li>
        <li><strong>Assinatura:</strong> plano, situação e datas de renovação. Os dados do cartão são tratados apenas pelo processador de pagamento; nós não os recebemos.</li>
      </ul>

      <h2>2. Para que usamos</h2>
      <ul>
        <li>Prestar o serviço: login, diagnósticos, histórico e acesso aos recursos do seu plano (execução de contrato).</li>
        <li>Cobrança da assinatura (execução de contrato).</li>
        <li>Segurança e prevenção de fraudes, e melhoria do app (legítimo interesse).</li>
      </ul>
      <p>Não vendemos seus dados.</p>

      <h2>3. Com quem compartilhamos</h2>
      <ul>
        <li><strong>Hospedagem e banco de dados:</strong> Lovable e seus provedores de infraestrutura, que guardam sua conta, histórico e fotos.</li>
        <li><strong>Inteligência artificial:</strong> o texto e as fotos que você envia para diagnóstico ou leitura OCR são processados por modelos de IA (como Google Gemini) por meio do serviço de IA da Lovable, só para gerar a resposta.</li>
        <li><strong>Pagamento:</strong> o processador de pagamento (Mercado Pago ou Stripe) recebe os dados necessários para a cobrança.</li>
      </ul>
      <p>Alguns desses provedores podem tratar dados fora do Brasil, com as garantias exigidas pela LGPD.</p>

      <h2>4. Estatísticas de visita</h2>
      <p>Usamos as estatísticas de visita da Lovable. Elas não usam cookies, não guardam nada no seu aparelho, não mantêm endereços IP e não identificam você. A Lovable coleta esses dados para nós. A <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">política de privacidade da Lovable</a> explica como ela os trata.</p>
      <p>São registrados: páginas visitadas, de onde o visitante veio, país, navegador, sistema operacional e tipo de aparelho, tempo de permanência, velocidade das páginas, erros e cliques. Registramos cliques e outras ações de todos os visitantes, a menos que o seu navegador envie um sinal Global Privacy Control. Os dados detalhados ficam guardados por 90 dias e os resumos diários por um ano.</p>
      <p>Contamos estatísticas básicas de visita para todos os visitantes: páginas visitadas, tempo na página, velocidade das páginas e erros. Isso não usa cookies e não identifica você.</p>

      <h2>5. Cookies e armazenamento no aparelho</h2>
      <ul>
        <li>Nosso provedor de hospedagem usa um cookie estritamente necessário, que garante que todas as páginas carregadas venham da mesma versão do site. Ele não contém informações sobre você e expira em até 7 dias.</li>
        <li>O app guarda no seu navegador a sessão de login, para manter você conectado, e os códigos e favoritos salvos para uso offline e o progresso das trilhas de diagnóstico. Você pode apagar esses dados limpando os dados do site no navegador.</li>
      </ul>

      <h2>6. Por quanto tempo guardamos</h2>
      <p>Mantemos seus dados enquanto sua conta existir. Após a exclusão, apagamos ou anonimizamos os dados, exceto os que a lei exige guardar (como registros fiscais de pagamento).</p>

      <h2>7. Segurança</h2>
      <p>Cada usuário só acessa os próprios dados e fotos. As fotos ficam em armazenamento privado e são abertas por links temporários.</p>

      <h2>8. Seus direitos</h2>
      <p>Você pode pedir acesso, correção, exportação ou exclusão dos seus dados, saber com quem os compartilhamos e revogar consentimentos. Envie o pedido para <a href="mailto:Easymechanics@hotmail.com">Easymechanics@hotmail.com</a>. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>

      <h2>9. Alterações</h2>
      <p>Podemos atualizar esta Política. Mudanças importantes serão avisadas no app.</p>
    </LegalPage>
  );
}
