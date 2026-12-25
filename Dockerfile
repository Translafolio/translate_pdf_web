FROM docker.io/oven/bun:1.5.0-slim AS base

WORKDIR /app

COPY bun.lock package.json ./

RUN bun install --frozen-lockfile

COPY . .

RUN bun run build

FROM docker.io/oven/bun:1.5.0-slim AS runner

WORKDIR /app

COPY --from=base /app/dist ./dist

RUN bun add --global serve@14.2.8

EXPOSE 3000

USER 1000

CMD ["bunx", "serve", "-s", "dist", "-l", "3000"]
