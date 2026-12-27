# Roadmap — Assinatura mensal MecTech AI

- [x] Auditoria de segurança — corrigidos os 11 alertas; modelo `.env.example` sem valores; 14 testes automatizados e verificações com a conta do usuário aprovados
- [ ] Ignorar e retirar `.env` do versionamento — bloqueado: `.gitignore` e `.env` são gerenciados pela plataforma; requer ajuste pelo usuário

- [x] Etapa 1 — Fechar brechas: assinatura só alterada pelo servidor, IA/OCR exigem plano no servidor, detalhes técnicos só para ELITE, MCP respeita plano
- [x] Etapa 2 — Esqueci minha senha + /redefinir-senha + troca de senha em Minha Conta (abas Assinatura e Segurança)
- [x] Páginas Termos de Uso e Política de Privacidade (e-mail real confirmado; falta identificação do responsável)
- [ ] Etapa 3 — Ativar Stripe integrado em modo de teste e criar PRO R$ 39,90/mês e ELITE R$ 59,90/mês (aguarda: upgrade do workspace Lovable para Pro)
- [ ] Etapa 4 — Checkout + webhook verificado (aprovado, renovação, falha, cancelamento, fim) — depende da Etapa 3
- [ ] Etapa 5 — Botão "Gerenciar assinatura" (portal) + /planos redesenhada — depende da Etapa 3
- [ ] Etapa 6 — Testes de pagamento em modo de teste — depende da Etapa 3
- [ ] Testar recuperação de senha com e-mail real (precisa do usuário clicar no link recebido)
- [x] Fotos (Scanner OCR e anexos do Diagnóstico IA) só são enviadas por assinantes PRO/ELITE — bloqueio no servidor antes do upload
- [x] Ocultar links antigos do Mercado Pago em /planos sem ativar cobrança
- [x] Corrigir preços exibidos em /planos: PRO R$ 39,90/mês e ELITE R$ 59,90/mês
- [x] Atualizar e-mail de contato em Termos e Privacidade para Easymechanics@hotmail.com
- [ ] Atualizar identificação do responsável em Termos e Privacidade — aguarda resposta do usuário
- [x] Criar imagem de compartilhamento do MECTECHPRO (1200×630, JPEG)
- [ ] Configurar Open Graph e Twitter com a imagem de compartilhamento — imagem já servida pelo app em /mectechpro-compartilhamento.jpg; falta o endereço público (usuário vai fornecer outro) para escrever a URL absoluta em index.html
