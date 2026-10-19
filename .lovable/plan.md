# MecTech AI — Preparação para assinatura mensal

## 1. Diagnóstico da estrutura atual

**O que já existe e funciona**
- Cadastro (`/cadastro`), login (`/login`) e conta (`/minha-conta`) com e-mail e senha, perfil criado automaticamente no cadastro.
- Tabela de assinaturas com níveis Free, PRO e ELITE; todo novo usuário começa como Free.
- Página `/planos` com PRO (R$ 49,90) e ELITE (R$ 89,90).
- Bloqueio visual (cadeado) no Diagnóstico IA (PRO) e nos detalhes técnicos dos códigos (ELITE).

**Problemas encontrados (graves)**
1. **Pagamento não libera nada sozinho**: os botões abrem links do Mercado Pago, mas nada avisa o app que o cliente pagou. O plano nunca muda automaticamente, e não há cancelamento, renovação ou inadimplência.
2. **Qualquer usuário pode se dar o plano ELITE**: a regra atual do banco permite que o próprio usuário crie um registro de assinatura com o plano que quiser, direto pelo navegador.
3. **O bloqueio é só visual**: o Diagnóstico IA (modo Premium) e o leitor de fotos (OCR) não verificam login nem plano no servidor; quem souber chamar diretamente usa de graça.
4. **Detalhes técnicos ELITE estão abertos**: a lista completa de códigos (causas, testes, soluções) pode ser lida por qualquer visitante; o cadeado só esconde na tela.
5. **Não existe "Esqueci minha senha"** nem a página para criar uma nova senha.
6. As ferramentas para agentes (MCP) também não verificam o plano.

## 2. O que precisa da sua autorização

- **Stripe integrado do Lovable**: exige plano pago do Lovable (Pro ou superior) no seu workspace. Hoje o seu plano não permite. Opções:
  - (A, recomendada) Fazer upgrade do workspace — o Stripe é criado na hora em **modo de teste**, sem precisar de conta própria. Para receber dinheiro real, depois você "reivindica" a conta Stripe e completa a verificação da empresa.
  - (B) Conectar sua própria conta Stripe com a chave secreta (digitada num formulário seguro, nunca no chat).
- **Estrutura dos planos** (decisão sua): começar com **um único plano mensal** ("MecTech PRO", que libera tudo que hoje é PRO + ELITE) ou manter PRO e ELITE. Preço sugerido: R$ 49,90/mês — confirme o valor.
- **Mercado Pago**: os links atuais serão desativados e substituídos pelo Stripe (confirme).
- **Impostos**: com vendedor no Brasil, o Stripe calcula e cobra impostos no checkout; declaração e recolhimento continuam com você/contador.

## 3. Plano de implementação (etapas incrementais)

**Etapa 1 — Fechar as brechas (sem depender de pagamento)**
- Remover a permissão de o usuário criar/alterar a própria assinatura; só o servidor altera.
- Diagnóstico IA Premium e OCR passam a exigir login e plano ativo verificado no servidor.
- Detalhes técnicos completos dos códigos servidos apenas a assinantes; visitantes/Free veem código, descrição e gravidade (como hoje na tela).
- Ferramentas MCP respeitam o plano.
- Teste: usuário Free tentando acessar diretamente recebe bloqueio.

**Etapa 2 — Conta e senha**
- "Esqueci minha senha" no login + página `/redefinir-senha`.
- Troca de senha dentro de Minha Conta (pedindo a senha atual).
- Teste: cadastro, confirmação por e-mail, login, recuperação.

**Etapa 3 — Ativar Stripe (modo de teste)**
- Habilitar a integração escolhida e criar o produto mensal em BRL.

**Etapa 4 — Checkout e webhooks**
- Botão "Assinar" abre o checkout Stripe vinculado à conta logada.
- Webhook com assinatura verificada atualiza o plano: pagamento aprovado, renovação, falha de pagamento (inadimplência), cancelamento e fim do período.
- O app libera o Premium **somente** após o webhook confirmar; voltar da página de sucesso não libera nada sozinho.
- Nenhum dado de cartão passa pelo app.

**Etapa 5 — Área do cliente**
- Minha Conta mostra plano, status, próxima cobrança/data de término e botão "Gerenciar assinatura" (portal do Stripe: trocar cartão, cancelar, ver faturas).
- Página `/planos` redesenhada com o plano mensal configurável.

**Etapa 6 — Testes comprovados (modo de teste)**
- Cadastro e login.
- Pagamento aprovado (cartão de teste 4242…) → Premium liberado.
- Pagamento recusado (cartão de teste recusado) → continua Free.
- Renovação e falha de renovação (simuladas pelos relógios de teste do Stripe).
- Cancelamento → acesso até o fim do período, depois bloqueio.
- Tentativa de burlar alterando tela/URL/dados → bloqueado.
- Relatório com o resultado de cada teste. Nada vai para modo real sem sua aprovação.

## 4. Configurações manuais que você fará (explicadas no momento)
- Upgrade do workspace Lovable (se opção A) ou informar a chave Stripe (opção B).
- Para receber pagamentos reais: reivindicar/verificar a conta Stripe (dados da empresa e conta bancária).
- Opcional: domínio de e-mail próprio para os e-mails de confirmação e recuperação de senha.

## Detalhes técnicos
- Remover policy INSERT de `user_subscriptions`; adicionar colunas `status`, `current_period_end`, `cancel_at_period_end`, `stripe_customer_id`, `stripe_subscription_id`, `environment`; função SECURITY DEFINER `has_active_plan(uid, plan)` usada em RLS e edge functions.
- `diagnosis-chat` e `ocr-scan`: validar JWT via `getUser()` e checar `has_active_plan` antes do modo premium/OCR; modo offline continua disponível conforme regra atual.
- `fault_codes`: manter SELECT público só de colunas básicas via view; colunas técnicas (causas, testes, soluções, passo a passo) via RPC/policy restrita a assinantes ativos. Ajustar `useFaultCodes`, `DiagnosticTrail`, pacote offline e MCP.
- Edge functions novas: `create-checkout`, `customer-portal`, `payments-webhook` (verificação de assinatura do webhook, idempotência por event id).
- `useSubscription` passa a considerar `status` e `current_period_end`; o cliente só lê, nunca grava.
- Atualizar memória do projeto: Mercado Pago substituído por Stripe.
