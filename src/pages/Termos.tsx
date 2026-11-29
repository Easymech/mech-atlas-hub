import { Link } from "react-router-dom";
import { LegalPage } from "@/components/legal/LegalPage";

export default function Termos() {
  return (
    <LegalPage title="Termos de Uso" updated="29 de novembro de 2026">
      <p>Ao criar uma conta ou usar o MecTechPro, você concorda com estes Termos. Se não concordar, não use o serviço.</p>

      <h2>1. O serviço</h2>
      <p>O MecTechPro é uma ferramenta de apoio ao diagnóstico de veículos e máquinas pesadas. Oferece consulta de códigos de falha dos padrões SAE (OBD-II e J1939), diagnóstico assistido por inteligência artificial, leitura de códigos por foto, manutenção guiada, histórico e acesso offline.</p>

      <h2>2. Limites das informações técnicas</h2>
      <ul>
        <li>Os códigos são do padrão SAE genérico. Limites, valores e procedimentos exatos variam conforme o fabricante e devem ser confirmados no manual oficial da máquina.</li>
        <li>As respostas da inteligência artificial são sugestões técnicas e podem conter erros. Elas não substituem a avaliação de um profissional qualificado.</li>
        <li>Você é responsável pelas decisões e reparos feitos com base no app, e por seguir as normas de segurança do trabalho (bloqueio de energia, uso de EPI, alívio de pressão etc.).</li>
      </ul>

      <h2>3. Conta</h2>
      <p>Você deve informar dados verdadeiros, manter sua senha em sigilo e é responsável pelo uso da sua conta. Avise-nos se suspeitar de acesso indevido.</p>

      <h2>4. Planos e pagamento</h2>
      <ul>
        <li>O plano Free é gratuito. Os planos PRO e ELITE são assinaturas mensais, com os preços exibidos na página <Link to="/planos">Planos</Link>.</li>
        <li>A assinatura renova automaticamente a cada mês até ser cancelada. O cancelamento vale ao fim do período já pago.</li>
        <li>Se o pagamento falhar, o acesso aos recursos pagos pode ser suspenso até a regularização.</li>
        <li>Em contratações online, você pode desistir em até 7 dias após a primeira contratação, conforme o Código de Defesa do Consumidor.</li>
      </ul>

      <h2>5. Uso proibido</h2>
      <ul>
        <li>Copiar, revender ou extrair em massa a base de códigos.</li>
        <li>Tentar burlar os bloqueios de plano ou acessar dados de outros usuários.</li>
        <li>Enviar conteúdo ilegal ou fotos de terceiros sem autorização.</li>
      </ul>
      <p>Podemos suspender contas que violem estes Termos.</p>

      <h2>6. Seu conteúdo</h2>
      <p>As fotos, descrições e diagnósticos que você envia continuam sendo seus. Você nos autoriza a processá-los apenas para prestar o serviço. Veja a <Link to="/privacidade">Política de Privacidade</Link>.</p>

      <h2>7. Responsabilidade</h2>
      <p>O serviço é oferecido "como está". Na medida permitida pela lei, não respondemos por danos causados por reparos, paradas de máquina ou decisões tomadas com base nas informações do app.</p>

      <h2>8. Alterações</h2>
      <p>Podemos atualizar estes Termos. Mudanças importantes serão avisadas no app.</p>

      <h2>9. Lei aplicável e contato</h2>
      <p>Estes Termos seguem as leis do Brasil. Dúvidas: <a href="mailto:contato@mectechpro.com.br">contato@mectechpro.com.br</a>.</p>
    </LegalPage>
  );
}
