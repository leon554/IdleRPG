FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/admin/package.json apps/admin/
COPY apps/mobile/package.json apps/mobile/
COPY apps/site/package.json apps/site/
COPY packages/shared/package.json packages/shared/

RUN npm ci --workspace apps/api --no-audit --no-fund

COPY packages/shared packages/shared
COPY apps/api apps/api

RUN npm run build -w apps/api


FROM node:22-bookworm-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/admin/package.json apps/admin/
COPY apps/mobile/package.json apps/mobile/
COPY apps/site/package.json apps/site/
COPY packages/shared/package.json packages/shared/

RUN npm ci --workspace apps/api --omit=dev --no-audit --no-fund && npm cache clean --force


FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    API_PORT=3000 \
    DATABASE_SSL_CA_FILE=/app/certs/rds-global-bundle.pem

WORKDIR /app

ADD https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /app/certs/rds-global-bundle.pem
RUN chmod 755 /app/certs && chmod 444 /app/certs/rds-global-bundle.pem

COPY --from=deps --chown=node:node /app/node_modules /app/node_modules
COPY --from=deps --chown=node:node /app/apps/api/node_modules /app/apps/api/node_modules
COPY --chown=node:node apps/api/package.json /app/apps/api/package.json
COPY --from=build --chown=node:node /app/apps/api/dist /app/apps/api/dist
COPY --chown=node:node apps/api/drizzle /app/apps/api/drizzle

WORKDIR /app/apps/api
USER node

LABEL app.idlesmith.service=api

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.API_PORT || 3000) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "node dist/migrate.js && exec node dist/index.js"]
