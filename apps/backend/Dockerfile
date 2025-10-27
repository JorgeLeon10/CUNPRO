# -------------------------------------------
# Etapa 1: Builder (construye el código)
# -------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Instala dependencias necesarias (Prisma requiere openssl)
RUN apk add --no-cache openssl

# Habilita PNPM
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copia manifests
COPY package.json pnpm-lock.yaml ./

# Instala dependencias (sin dev ni cache extra)
RUN pnpm install --frozen-lockfile

# Copia todo el código fuente
COPY . .

# Genera Prisma Client y compila NestJS
RUN pnpm prisma generate && pnpm build


# -------------------------------------------
# Etapa 2: Runtime (ligera y optimizada)
# -------------------------------------------
FROM node:20-alpine

WORKDIR /usr/src/app

# Instala OpenSSL para Prisma
RUN apk add --no-cache openssl

# Copia node_modules y dist desde el builder
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma
COPY package.json ./

# Exponer puertos
EXPOSE 3000 5555

# Comando de inicio
CMD ["node", "dist/main.js"]
