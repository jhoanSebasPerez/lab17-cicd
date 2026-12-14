# ── Etapa 1: build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Instalar dependencias (incluye devDependencies para compilar TS)
COPY package*.json ./
RUN npm ci

# Compilar TypeScript → dist/
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

# ── Etapa 2: runtime (imagen mínima) ─────────────────────────────────────────
FROM node:20-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

# Solo dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev

# Copiar el código compilado desde la etapa de build
COPY --from=build /app/dist ./dist

# Ejecutar como usuario no root (incluido en la imagen alpine)
USER node

EXPOSE 8080

CMD ["node", "dist/server.js"]
