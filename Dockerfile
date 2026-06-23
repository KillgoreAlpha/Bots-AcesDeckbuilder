# Multi-stage Dockerfile for Next.js with Prisma - Production Ready

# Stage 1: Dependencies
FROM node:22-slim AS deps
RUN apt-get update && apt-get install -y \
    openssl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./
# Install dependencies
RUN npm ci

# Stage 2: Builder
FROM node:22-slim AS builder
RUN apt-get update && apt-get install -y \
    openssl \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Download card images from release if not present in build context (CI builds)
ARG CARD_IMAGES_URL=""
RUN if [ -n "$CARD_IMAGES_URL" ] && [ ! -f "public/card-images/weapons/WeaponsBack.png" ]; then \
    echo "Downloading card images from $CARD_IMAGES_URL..." && \
    curl -fL "$CARD_IMAGES_URL" | tar -xz -C public/ && \
    echo "Card images downloaded."; \
fi

# Generate Prisma Client (skip remote checksum verification to allow offline/restricted builds)
ENV PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1
RUN npx prisma generate

# Disable Next.js telemetry
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js application
RUN npm run build

# Obfuscate server-side output and custom scripts
RUN npm install --save-dev javascript-obfuscator && \
    npx javascript-obfuscator prisma/seed.js --output prisma/seed.js \
      --compact true --string-array true --string-array-encoding base64 \
      --identifier-names-generator mangled --self-defending false \
      --control-flow-flattening false --dead-code-injection false && \
    npx javascript-obfuscator prisma/seed-admin.js --output prisma/seed-admin.js \
      --compact true --string-array true --string-array-encoding base64 \
      --identifier-names-generator mangled --self-defending false \
      --control-flow-flattening false --dead-code-injection false && \
    npx javascript-obfuscator prisma/seed-precons.js --output prisma/seed-precons.js \
      --compact true --string-array true --string-array-encoding base64 \
      --identifier-names-generator mangled --self-defending false \
      --control-flow-flattening false --dead-code-injection false && \
    npx javascript-obfuscator scripts/check-license.js --output scripts/check-license.js \
      --compact true --string-array true --string-array-encoding base64 \
      --identifier-names-generator mangled --self-defending false \
      --control-flow-flattening false --dead-code-injection false

# Stage 3: Runner (Production)
FROM node:22-slim AS runner

# Install runtime dependencies: MariaDB (MySQL-compatible), supervisor, and utilities
RUN apt-get update && apt-get install -y \
    openssl \
    ca-certificates \
    curl \
    default-mysql-server \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Clear the data dir that apt pre-initialised so our entrypoint controls setup
RUN rm -rf /var/lib/mysql && \
    mkdir -p /var/run/mysqld /var/lib/mysql /var/log/supervisor && \
    chown mysql:mysql /var/run/mysqld /var/lib/mysql

# Copy necessary files from builder
COPY --from=builder /app/public ./public


COPY --from=builder /app/package.json ./package.json

# Copy Next.js build output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copy Prisma files
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/node_modules/@standard-schema ./node_modules/@standard-schema
COPY --from=builder /app/node_modules/c12 ./node_modules/c12
COPY --from=builder /app/node_modules/chokidar ./node_modules/chokidar
COPY --from=builder /app/node_modules/citty ./node_modules/citty
COPY --from=builder /app/node_modules/confbox ./node_modules/confbox
COPY --from=builder /app/node_modules/consola ./node_modules/consola
COPY --from=builder /app/node_modules/deepmerge-ts ./node_modules/deepmerge-ts
COPY --from=builder /app/node_modules/defu ./node_modules/defu
COPY --from=builder /app/node_modules/destr ./node_modules/destr
COPY --from=builder /app/node_modules/dotenv ./node_modules/dotenv
COPY --from=builder /app/node_modules/effect ./node_modules/effect
COPY --from=builder /app/node_modules/empathic ./node_modules/empathic
COPY --from=builder /app/node_modules/exsolve ./node_modules/exsolve
COPY --from=builder /app/node_modules/fast-check ./node_modules/fast-check
COPY --from=builder /app/node_modules/giget ./node_modules/giget
COPY --from=builder /app/node_modules/jiti ./node_modules/jiti
COPY --from=builder /app/node_modules/node-fetch-native ./node_modules/node-fetch-native
COPY --from=builder /app/node_modules/nypm ./node_modules/nypm
COPY --from=builder /app/node_modules/ohash ./node_modules/ohash
COPY --from=builder /app/node_modules/pathe ./node_modules/pathe
COPY --from=builder /app/node_modules/perfect-debounce ./node_modules/perfect-debounce
COPY --from=builder /app/node_modules/pkg-types ./node_modules/pkg-types
COPY --from=builder /app/node_modules/pure-rand ./node_modules/pure-rand
COPY --from=builder /app/node_modules/rc9 ./node_modules/rc9
COPY --from=builder /app/node_modules/readdirp ./node_modules/readdirp
COPY --from=builder /app/node_modules/tinyexec ./node_modules/tinyexec

# Copy additional modules
COPY --from=builder /app/node_modules/xlsx ./node_modules/xlsx
COPY --from=builder /app/node_modules/sharp ./node_modules/sharp
COPY --from=builder /app/node_modules/bcryptjs ./node_modules/bcryptjs
COPY --from=builder /app/database.xlsx ./database.xlsx

# Copy custom scripts (obfuscated)
COPY --from=builder /app/scripts ./scripts

# Copy entrypoint and helper scripts
COPY docker-entrypoint.sh /usr/local/bin/
COPY start-app.sh /usr/local/bin/
COPY analytics-cron.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh \
              /usr/local/bin/start-app.sh \
              /usr/local/bin/analytics-cron.sh

# Copy supervisord config
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Create uploads directory and writable .env
RUN mkdir -p /app/public/uploads/deck-covers /app/public/uploads/avatars && \
    touch /app/.env

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "server.js"]
