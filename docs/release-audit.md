# Auditoria técnica 1.0.0

## Escopo e linha de base

O projeto é uma landing page Vue/Vite com HTML pré-renderizado, três idiomas no cliente, dois formulários e uma página de erro. A estrutura de app, domínio e componentes compartilhados já refletia as responsabilidades do site. Os idiomas alternam o conteúdo na mesma URL. A rota pública indexável é `/`. A rota de erro e os endpoints da API têm semântica própria.

| Prioridade | Diagnóstico                                                                                                     | Correção                                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Alta       | A produção Docker usava Nginx e a API Node.js. O SDK de e-mail carregava 32 dependências removidas na migração. | Roteamento nativo no Pages, adaptador HTTPS e prévia Docker com Wrangler.                                              |
| Alta       | Receber um domínio já podia tornar um build indexável.                                                          | Ambiente e indexação explícitos, bloqueio de branch de preview, canonical e sitemap gerados para a origem configurada. |
| Alta       | Limitação de tráfego por processo e nenhum registro de duplicidade entre instâncias.                            | D1 compartilhado, HMAC, limites por cliente e globais, honeypot e bloqueio de reenvio em caso de resultado incerto.    |
| Alta       | Falta de headers para a API e uso de configuração estática de segurança fora do Pages.                          | Política de conteúdo e cache nos estáticos e cabeçalhos diretamente nas respostas da Function.                         |
| Alta       | O npm audit identificou cinco ocorrências transitivas moderadas na cadeia da ferramenta Emailens.               | Override de `css-what` para a versão corrigida e execução dos testes de compatibilidade.                               |
| Média      | Localidades e glifos sem uso imediato participavam do carregamento inicial.                                     | Idiomas secundários sob demanda, runtime i18n com recursos pré-compilados e fonte de ícones com os glifos usados.      |
| Média      | Faltava atalho de teclado para o conteúdo e links do rodapé tinham alvos pequenos.                              | Skip link, foco no conteúdo, campos invisíveis fora da árvore acessível e alvos de pelo menos 24 px no rodapé.         |
| Média      | A CI tinha parâmetros e opções de ferramentas desativadas, inclusive referências a EmailJS.                     | Um script de validação compartilhado, workflow Linux executado no Docker e cobertura adicional no Windows.             |

A fonte de ícones caiu de 128,35 kB para 2,17 kB. O bundle de entrada caiu de aproximadamente 65,16 kB gzip para 50,07 kB gzip. A página, a reserva e o rodapé têm chunks próprios, e inglês e espanhol carregam após a seleção do idioma. O preload cobre as fontes do título, da descrição e dos ícones do hero. As caixas dos ícones em botões e selos reservam espaço antes do download da fonte. O navegador pode adiar a renderização interna dos cartões de ciclos e treinadores fora da área visível. As animações existentes respeitam a preferência por movimento reduzido.

## Resultados no Docker

Lighthouse mediu três vezes a página `/` em cada dispositivo, com o build de produção servido pelo Wrangler e a origem canônica de teste `https://foundry-barbell.example`. O gate usa a mediana por métrica.

| Dispositivo | Performance | Acessibilidade | Boas práticas | SEO |    LCP |    CLS |    TBT |
| ----------- | ----------: | -------------: | ------------: | --: | -----: | -----: | -----: |
| Mobile      |          95 |            100 |           100 | 100 | 0,81 s | 0,0010 | 265 ms |
| Desktop     |         100 |            100 |           100 | 100 | 0,45 s | 0,0002 |  20 ms |

As notas mobile individuais de performance foram 88, 96 e 95. Na primeira rodada comparável no Docker, a mediana foi 85, com CLS de 0,132 e TBT de 418 ms. O limite de 95 permaneceu obrigatório em ambas as configurações. A rota de erro foi validada separadamente pelo status HTTP 404.

O Docker executou instalação limpa via `npm ci`, auditoria de dependências com zero alertas, lint, formatação, verificação dos tipos do frontend, sete testes unitários, nove de integração, sete de qualidade em cada perfil de build e 12 E2E. O build medido usou 66.551 dos 75.000 bytes gzip de JavaScript e 5.025 dos 8.000 bytes gzip de CSS.

O CodeQL CLI 2.27.6 executou 89 consultas em um contêiner Linux, com 40 arquivos JS/TS e dois workflows extraídos e zero alertas no SARIF. O actionlint 1.7.12 validou os workflows. Os relatórios estão em `test-results/codeql.sarif`, `test-results/junit.xml` e `test-results/lighthouse/`.

O Docker Compose serviu a prévia com HTTP 200, CSP e `X-Robots-Tag: noindex, follow`. Um GET na rota de reserva retornou 405 com o Wrangler. A resolução nativa de `/index.html` retornou 308 para `/`. [Roteamento do Cloudflare Pages](https://developers.cloudflare.com/pages/functions/routing/).

## Validação e limitações

A pontuação de acessibilidade do Lighthouse cobre um conjunto automatizado de regras. As verificações Playwright e axe também exercitam teclado, foco, menu, reflow, idioma e formulários. Para WCAG 2.2 AA, a revisão com leitores de tela reais e tecnologias assistivas continua sendo uma verificação separada. O Lighthouse mede condições de laboratório. A comprovação de INP no percentil 75 depende de dados de campo após publicação.

Em um roteiro manual no Chromium com o build servido pelo Wrangler, o Event Timing registrou máximos de 184 ms no desktop e 88 ms no mobile para os cliques observados ao abrir o menu e trocar o idioma. A amostra é de laboratório e cobre somente essas interações. As capturas em 1440 e 390 px mantiveram a tipografia, as cores, os ícones e a composição da página.

Emailens analisa compatibilidade do HTML para diferentes clientes. A menor pontuação dos três casos de teste foi 97/100 em 21 clientes. Gmail, Outlook e Apple Mail instalados, inclusive dark mode, precisam de inspeção de renderização para confirmar o resultado em clientes reais.

O teste real no Sandbox enviou uma reserva e uma solicitação de newsletter pelo Wrangler no Docker. A reserva repetida devolveu a referência original. O teste também confirmou a recuperação após o limite do Sandbox, com nova tentativa 60 segundos depois. A configuração transacional exige um domínio verificado e permanece desativada no projeto de teste. [API Sandbox do Mailtrap](https://docs.mailtrap.io/email-sandbox/setup/sandbox-api-integration).

O job adicional do Windows exige um runner Windows. Upload de artefatos, publicação SARIF, permissões e contexto de eventos do GitHub Actions dependem do serviço hospedado. O Dependabot é configurado em `.github/dependabot.yml` e executado pelo GitHub. O guia de publicação descreve as configurações da Cloudflare e o controle de envio transacional. Use a revisão anterior como rollback de código e desabilite os envios reais antes de trocar a versão caso haja uma falha no provedor.
