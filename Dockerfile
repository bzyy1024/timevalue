# Multi-stage Dockerfile for Next.js (Next 16) standalone production
# - Builder stage uses pnpm to install deps and build with output: 'standalone'
# - Runner stage runs the standalone server.js directly

FROM node:20-alpine AS builder
WORKDIR /app

# System deps for some native modules during install/build
RUN apk add --no-cache python3 make g++ git

# Enable Corepack and activate pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./

# Install dependencies (uses lockfile)
RUN pnpm install --frozen-lockfile

# Copy source and build
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# Copy standalone build (includes server.js and bundled deps)
COPY --from=builder /app/.next/standalone ./
# Copy static assets (CSS, JS, images, etc.)
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["node", "server.js"]
