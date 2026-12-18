# syntax=docker/dockerfile:1.7
# MSAI Modular — production image (Next.js standalone, non-root).
ARG NODE_IMAGE=node:22-alpine

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

FROM ${NODE_IMAGE} AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run type-check && npm test && node scripts/verify-assets.mjs && npm run build

FROM ${NODE_IMAGE} AS runtime
ARG GIT_SHA=unknown
ARG APP_VERSION=0.0.0
LABEL org.opencontainers.image.title="msai-modular" \
      org.opencontainers.image.description="MSAI Modular website (modular.mediastreamai.com)" \
      org.opencontainers.image.vendor="Media Stream AI Limited" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.version="${APP_VERSION}"
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3100 \
    HOSTNAME=0.0.0.0 \
    DATA_DIR=/data \
    GIT_SHA=${GIT_SHA} \
    APP_VERSION=${APP_VERSION}
# The runtime only runs `node server.js`: drop package managers (smaller surface, no npm CVEs).
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
      /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-* \
 && addgroup -S -g 10001 app && adduser -S -u 10001 -G app app && mkdir -p /data && chown app:app /data
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER 10001:10001
EXPOSE 3100
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3100/api/health || exit 1
CMD ["node", "server.js"]
