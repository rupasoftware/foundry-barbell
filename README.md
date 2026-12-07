<h1 align="center">Foundry Barbell</h1>

<p align="center">
  Landing page do Foundry Barbell Club em Vue 3, Sass e Vite.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT" /></a>
  <img src="https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&amp;logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&amp;logoColor=white" alt="Node.js 24" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&amp;logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white" alt="Docker" />
</p>

---

## Visão Geral

Landing page do Foundry Barbell Club em Vue 3, Sass e Vite. A imagem de produção usa Nginx para servir o build.

## Sumário

- [Instalação Local](#instalação-local)
- [Build e Execução](#build-e-execução)
- [Desenvolvimento](#desenvolvimento)
- [Licença](#licença)

---

## Instalação Local

- Node.js 24.12 ou superior, ou Node.js 22.18 ou superior da série 22, e npm.
- Docker com Compose para executar o contêiner de produção.
- `act` e Docker em execução para rodar a CI localmente.

```sh
npm ci
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173). O código-fonte fica em `src/`. Os arquivos estáticos de `public/` são copiados para o build sem transformação.

---

## Build e Execução

```sh
npm run build
npm run preview
```

O Vite gera o build em `dist/`. A prévia local fica em [http://localhost:4173](http://localhost:4173).

### Form submission API

Vite serves the reservation and newsletter endpoints during development and preview. In production, Nginx proxies both endpoints to the Node.js service in Docker Compose.

Use `.env.example` to configure Mailtrap. Vite reads local settings from `.env.local`; Docker Compose reads its environment or a `.env` file. Sandbox mode uses the configured Mailtrap inbox. Sending mode requires a verified sender.

```sh
npm run test:integration
```

### Docker

```sh
docker compose up --build -d
```

Abra [http://127.0.0.1:8080](http://127.0.0.1:8080). Para mudar a porta no host, defina `HOST_PORT` no ambiente ou em um arquivo `.env` ao lado do Compose, por exemplo, `HOST_PORT=8081`.

O Dockerfile compila o frontend com Node.js e copia `dist/` para uma imagem Nginx executada como usuário sem privilégios. O Nginx serve `index.html` para rotas do frontend acessadas diretamente.

Para parar e remover o contêiner, execute `docker compose down`.

---

## Desenvolvimento

```sh
npm run lint
npm run build
```

O ESLint verifica arquivos JavaScript e componentes Vue. O GitHub Actions executa lint, build e testes de ponta a ponta em pull requests e em pushes para `main` e `develop`.

### Testes de ponta a ponta

```sh
npx playwright install chromium
npm run test:e2e
```

O Playwright inicia o servidor de desenvolvimento do Vite localmente e executa os testes de `test/` no Chromium. Na CI, o Playwright inicia a prévia do build gerado na etapa anterior.

### CI local com act

Com o Docker em execução, rode os comandos a partir da raiz do repositório.

```sh
act push -j checks
act pull_request -j checks
```

O arquivo `.actrc` associa o runner `ubuntu-latest` à imagem `catthehacker/ubuntu:act-24.04`. Na primeira execução, o `act` baixa essa imagem.

---

## Licença

Este projeto é distribuído sob a [licença MIT](LICENSE).

---

<p align="center">
  <strong>Foundry Barbell</strong>
  <br />
  <sub>Template de frontend · Mantido por <a href="https://github.com/rupasoftware">RUPA Software</a></sub>
</p>
