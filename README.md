<h1 align="center">Foundry Barbell</h1>

<p align="center">
  A landing page for Foundry Barbell Club, built with Vue 3, Sass, and Vite.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&amp;logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&amp;logoColor=white" alt="Node.js 24" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&amp;logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&amp;logoColor=white" alt="Docker" />
</p>

---

## Overview

A multilingual club website with training plans, reservation requests, and a newsletter signup. The build prerenders the landing page in Portuguese.

## Getting Started

Use Node.js 22.18 or later in the 22.x series, or 24.12 or later.

```sh
npm ci
npm run dev
```

Vite prints the local URL. If PowerShell blocks `npm.ps1`, use `npm.cmd`.

## Project Structure

| Path | Responsibility |
| --- | --- |
| `src/app/` | Layout, navigation, and translations |
| `src/domains/home/` | Landing page, training data, and sections |
| `server/submissions/` | Reservation and newsletter endpoints and Mailtrap adapter |
| `scripts/` | Build and SEO generation |

## Configuration

Set `VITE_SITE_URL` to the public HTTPS origin to generate the canonical URL, social preview and sitemap. Set `VITE_SITE_INDEXABLE=false` for a preview with its own HTTPS origin. The preview keeps its share metadata and sends `noindex` without publishing a sitemap.

See [the environment example](.env.example) for Mailtrap settings. Vite reads `.env.local`. Docker Compose reads the environment or `.env`. Sandbox mode uses the configured inbox. Sending mode requires a verified sender.

To audit an indexable build in Lighthouse, build with `VITE_SITE_URL` set to an HTTPS origin and `VITE_SITE_INDEXABLE=true`, then run `npm run preview`. A build without the origin deliberately has `noindex` and fails Lighthouse's indexing check.

## Build and Deployment

```sh
npm run build
npm run preview
```

Run `docker compose up --build -d` to start Nginx and the Node.js submission API. The site is available at [127.0.0.1:8080](http://127.0.0.1:8080). Set `HOST_PORT` to change the port and run `docker compose down` to stop the services.

## Development

```sh
npm run lint
npm run test:unit
npm run test:integration
npm run build
npm run test:quality
npx playwright install chromium
npm run test:e2e
```

For local CI with Docker running, use `act push -j checks --matrix os:ubuntu-latest` to run the Linux job and `act push -j codeql` to run the security job. [The act configuration](.actrc) selects the runner image. On Windows, run the checks above directly. Set `CI=1` in the test environment to run Playwright against the production build.

## License

[MIT License](LICENSE).

---

Maintained by [RUPA Software](https://github.com/rupasoftware).
