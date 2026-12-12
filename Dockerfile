FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS dependencies
WORKDIR /app
ENV WRANGLER_SEND_METRICS=false
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS source
COPY . .

FROM dependencies AS certificates
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*

FROM dependencies AS browser
RUN npx playwright install --with-deps chromium

FROM browser AS checks
ENV CI=true
RUN apt-get update && apt-get install -y --no-install-recommends procps && rm -rf /var/lib/apt/lists/*
COPY --from=certificates /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY . .
CMD ["npm", "run", "ci"]

FROM source AS build
ARG VITE_SITE_URL
RUN npm run build

FROM dependencies AS runtime
ENV CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV=false
COPY --from=certificates /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --chown=node:node --from=build /app/dist ./dist
COPY --chown=node:node functions/ ./functions/
COPY --chown=node:node server/ ./server/
COPY --chown=node:node src/domains/home/data/content.js ./src/domains/home/data/content.js
COPY --chown=node:node src/app/i18n/locales/pt-BR.json ./src/app/i18n/locales/pt-BR.json
COPY --chown=node:node migrations/ ./migrations/
COPY --chown=node:node wrangler.toml ./
RUN mkdir -p .wrangler/state && chown -R node:node .wrangler
USER node
EXPOSE 8080
CMD ["sh", "-ec", "npm run db:local && exec ./node_modules/.bin/wrangler pages dev dist --ip 0.0.0.0 --port 8080"]
