# Foundry Barbell 1.0.0

## Arquitetura e publicação

- O Vue/Vite continua pré-renderizando a landing em português. A rota indexável é `/`. Inglês e espanhol são modos da mesma página.
- `functions/api` contém as rotas nativas. `server/submissions` é código compatível com Workers. D1 armazena hashes, contadores e referências temporárias. O guia em `docs/deployment.md` tem os bindings, os dois perfis de publicação e o processo de implantação.
- O número da release está no manifesto e no changelog. A implantação Cloudflare usa as configurações remotas do painel, enquanto `wrangler.toml` define o D1 local.

## Validação e decisões

- O gate mais completo é `docker build --target checks -t foundry-checks .` seguido da execução da imagem. O relatório em `docs/release-audit.md` registra métricas e escopo. Teste real do Sandbox passou no Docker após backoff de 60 segundos.
- A imagem slim precisa do bundle de certificados Debian para o Workers runtime. O Lighthouse usa `ps` para encerrar a árvore do servidor entre mobile e desktop.
- A data de compatibilidade escolhida do Workers usa `redirect: 'manual'` no Mailtrap. O aplicativo rejeita respostas de redirecionamento sem seguir a URL.
- Fontes do hero em preload e largura reservada para os ícones corrigiram o CLS mobile. Dividir a hidratação da página, do formulário e do rodapé levou a mediana de performance mobile a 95. Desktop ficou em 100.
- GitHub Actions mantém CodeQL e validação Windows. O upload hosted, métricas de campo e configuração real de DNS, D1 e envio transacional dependem dos ambientes de implantação.
