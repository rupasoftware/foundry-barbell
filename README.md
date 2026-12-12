# Foundry Barbell Club

Site em português, inglês e espanhol com planos de treino, pedidos de reserva e inscrição na newsletter. A página principal é pré-renderizada em português com Vue, Sass e Vite.

## Desenvolvimento

Use Node.js 24.23.0, a mesma versão do Docker e da CI.

```sh
npm ci
npm run dev
```

Para desenvolver os formulários, copie `.dev.vars.example` para `.dev.vars` com credenciais do Mailtrap Sandbox. Em outro terminal, prepare a base local e inicie o Wrangler. O Vite encaminha `/api` ao Wrangler.

```sh
npm run build
npm run db:local
npm run preview
```

O Wrangler serve o build em `http://127.0.0.1:4174`. Para uma prévia isolada pelo Docker, use `docker compose up --build` e abra `http://127.0.0.1:8080`. O Compose padrão permite verificar o site e o comportamento da API sem credenciais. Os testes de Sandbox usam um arquivo de configuração fornecido somente ao runtime.

| Diretório             | Responsabilidade                                                      |
| --------------------- | --------------------------------------------------------------------- |
| `src/app/`            | Layout, navegação e idiomas                                           |
| `src/domains/home/`   | Conteúdo, sessões e reserva                                           |
| `functions/api/`      | Pontos de entrada nativos do Cloudflare Pages                         |
| `server/submissions/` | Validação, rate limiting e duplicidade, e-mails e integração Mailtrap |
| `migrations/`         | Esquema do D1 para os formulários                                     |
| `scripts/` e `test/`  | Build, SEO e validação                                                |

## Validação da release

```sh
docker build --target checks -t foundry-checks .
docker run --rm --init --shm-size=1g --mount "type=bind,source=${PWD}/test-results,target=/app/test-results" foundry-checks
```

Crie `test-results` antes de executar o comando com `--mount`. Aponte o Docker para contêineres Linux. A rotina verifica os dois perfis de publicação. O Lighthouse usa três rodadas por dispositivo no Wrangler e exige mediana de pelo menos 95 nas quatro categorias.

Para executar as mesmas verificações localmente, use `npx playwright install chromium` e `npm run ci`. O job do Windows usa `npm run ci -- checks`. O CodeQL continua como job separado no GitHub Actions. Para tentar reproduzir sua análise local, use `act push -j codeql`.

Consulte o [guia de publicação](docs/deployment.md) para configurar Cloudflare Pages e Mailtrap, e a [auditoria da versão](docs/release-audit.md) para os resultados e limites de verificação.

## Licença

[MIT](LICENSE). As fontes do site mantêm suas próprias licenças. O subconjunto de ícones vem de `@material-design-icons/font@0.14.15` e inclui a [licença Apache 2.0](public/material-icons-license.txt). Para recompilá-lo, execute `python scripts/subset-icons.py /caminho/material-icons.woff2` com FontTools e Brotli instalados.
