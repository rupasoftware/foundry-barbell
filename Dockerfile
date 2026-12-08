FROM node:26-bookworm-slim AS frontend
WORKDIR /build

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY public/ ./public/
COPY src/ ./src/
COPY server/ ./server/
COPY scripts/ ./scripts/
ARG VITE_SITE_URL
ARG VITE_SITE_INDEXABLE
RUN npm run build

FROM node:26-bookworm-slim AS submission-api
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server/ ./server/
COPY src/domains/home/data/content.js ./src/domains/home/data/content.js
COPY src/app/i18n/locales/pt-BR.json ./src/app/i18n/locales/pt-BR.json
USER node
CMD ["node", "server/index.js"]

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend /build/dist/ /usr/share/nginx/html/
EXPOSE 8080
