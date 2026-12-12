# Publicação no Cloudflare Pages

## Build e indexação

No painel do Cloudflare Pages, configure a raiz do projeto, o comando `npm run build`, o diretório de saída `dist`, o Node.js `24.23.0` e a data de compatibilidade do runtime `2026-10-01`. Para implantação via Git, mantenha `main` como branch de produção ou ajuste `CF_PAGES_PRODUCTION_BRANCH` para coincidir com o painel. Mantenha o diretório `functions/` na raiz. As duas rotas da API são as únicas cobertas pelo manifesto `_routes.json`.

| Variável de build            | Preview e demonstração                      | Produção indexável                 |
| ---------------------------- | ------------------------------------------- | ---------------------------------- |
| `SITE_ENV`                   | `preview` ou vazio                          | `production`                       |
| `VITE_SITE_INDEXABLE`        | `false` ou vazio                            | `true`                             |
| `VITE_SITE_URL`              | Origem HTTPS do próprio ambiente, se houver | Origem HTTPS do domínio definitivo |
| `CF_PAGES_PRODUCTION_BRANCH` | Padrão `main`                               | Mesmo valor da branch de produção  |

Configure conjuntos independentes de variáveis nas abas **Preview** e **Production**. O build valida a configuração antes de gerar o HTML. O preview envia `X-Robots-Tag: noindex, follow` e usa a mesma diretiva no HTML para que crawlers possam lê-la. Se o preview for privado, restrinja o acesso no painel. Use um redirecionamento permanente na Cloudflare para encaminhar o endereço de produção `*.pages.dev` e outros domínios equivalentes ao domínio canônico. A plataforma já redireciona `/index.html` para `/` e usa a página 404 com status HTTP 404.

O `wrangler.toml` tem um identificador fictício de D1 para testes locais. Configure a data e os bindings reais no painel. Para publicação direta via CLI, execute `npx wrangler pages deploy dist --project-name NOME_DO_PROJETO --branch BRANCH` com as variáveis de build desse ambiente e com os bindings configurados no painel. Valide as configurações antes de anexar o domínio público.

## D1 e Mailtrap

Crie bancos D1 separados para Preview e Production e adicione o binding `SUBMISSIONS_DB` a cada ambiente. Aplique `migrations/0001_submissions.sql` nos respectivos bancos antes de habilitar os formulários. Na implantação local o comando é `npm run db:local`. Em um D1 novo também é possível usar o editor SQL do painel para aplicar o arquivo.

| Variável de runtime          | Configuração                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| `MAILTRAP_MODE`              | `sandbox` ou `production`. O padrão é `sandbox`.                                          |
| `MAILTRAP_API_TOKEN`         | Segredo com permissão de envio apenas para o ambiente correspondente.                     |
| `MAILTRAP_INBOX_ID`          | ID da caixa de entrada no Sandbox. Vazio em produção transacional.                        |
| `MAILTRAP_FROM_EMAIL`        | Remetente. Use o domínio verificado no Mailtrap para produção.                            |
| `MAILTRAP_FROM_NAME`         | Nome exibido. O padrão é Foundry Barbell Club.                                            |
| `MAILTRAP_TO_EMAIL`          | Caixa receptora da equipe.                                                                |
| `SUBMISSIONS_HASH_KEY`       | Segredo estável e independente em cada ambiente, com pelo menos 32 caracteres aleatórios. |
| `SUBMISSIONS_ENV`            | `production` apenas no ambiente de produção transacional.                                 |
| `SUBMISSIONS_PUBLIC_ORIGIN`  | Origem HTTPS exata para receber envios de produção.                                       |
| `MAILTRAP_ENABLE_PRODUCTION` | `true` apenas para habilitar o envio transacional.                                        |

O runtime usa a API HTTPS do Mailtrap com autenticação Bearer, timeout de oito segundos e endereço do visitante no Reply-To. Configure SPF, DKIM e DMARC para o domínio escolhido e verifique a identificação do remetente no painel do Mailtrap. As notificações vão para a equipe. O formulário de newsletter continua registrando uma solicitação de inscrição por e-mail.

O D1 limita oito tentativas por cliente e 120 tentativas no conjunto das duas rotas por janela de um minuto. Também armazena por 15 minutos a impressão digital protegida por HMAC e a referência da reserva. Dados do formulário e IP bruto ficam fora do banco. Um reenvio já concluído reaproveita a resposta. Se o provedor ainda estiver processando a solicitação ou o resultado for incerto, o servidor retorna 409 durante a janela para evitar duplicidade. O honeypot filtra preenchimentos automáticos simples. Regras de rate limiting na borda podem mitigar tráfego distribuído antes de atingir o D1.

Teste real com dados sintéticos e credenciais de Sandbox em `.dev.vars`. No Docker monte esse arquivo somente para leitura em `/app/.dev.vars`, publique a porta local 8080 e execute `node scripts/sandbox-smoke.js http://127.0.0.1:8080`. Os segredos ficam no runtime e o smoke test informa somente o resultado da comunicação com a API. Confira os dois e-mails na caixa do Sandbox.

## Verificação após implantação

Confirme a origem canônica no HTML e no sitemap, os cabeçalhos, a ausência de indexação nos previews, o 404 real e os endpoints. Com o Sandbox ativado, envie uma solicitação sintética de cada formulário. Só então configure as credenciais transacionais e habilite os envios reais no painel. Se precisarem ser interrompidos, desabilite `MAILTRAP_ENABLE_PRODUCTION` e publique a configuração novamente.
