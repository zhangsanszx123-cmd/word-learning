# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
FROM base AS deps
RUN npm install -g pnpm@12.15.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=word-learning-pnpm,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
FROM deps AS builder
COPY . .
ARG NEXT_PUBLIC_APP_URL=https://words.ai-video.site
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
# Only a non-secret placeholder is needed for module initialization; no DB calls.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1/build pnpm build
FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/db/connection.mjs ./db/connection.mjs
COPY --from=builder --chown=node:node /app/db/migrations ./db/migrations
COPY --from=builder --chown=node:node /app/db/checks ./db/checks
COPY --from=builder --chown=node:node /app/scripts/migrate.mjs /app/scripts/verify-migration.mjs ./scripts/
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
 CMD ["node","-e","fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server.js"]
