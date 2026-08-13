FROM oven/bun:1 AS builder
WORKDIR /app
COPY package.json bun.lockb ./
COPY common ./common
COPY frontend ./frontend
RUN bun install --frozen-lockfile
RUN cd frontend && bun run build

FROM nginx:alpine
COPY --from=builder /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
