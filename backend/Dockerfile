# Build stage
FROM oven/bun:1 AS builder
WORKDIR /app
COPY package.json bun.lockb ./
COPY common ./common
COPY backend ./backend
RUN bun install --frozen-lockfile
RUN cd backend && bun run build

# Production stage
FROM oven/bun:1-slim AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package.json bun.lockb ./
COPY common ./common
COPY backend/package.json ./backend/
RUN bun install --frozen-lockfile --production
COPY --from=builder /app/backend/lib ./backend/lib
COPY --from=builder /app/common/src ./common/src
EXPOSE 4000
USER bun
CMD ["bun", "backend/lib/main.js"]
