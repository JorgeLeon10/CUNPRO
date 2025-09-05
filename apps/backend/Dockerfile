# Etapa de build
FROM node:18 AS builder
WORKDIR /usr/src/app

# Copiamos solo lo necesario para instalar deps
COPY package*.json ./
# (Opcional) si dejaste un .npmrc con legacy-peer-deps=true, cópialo también:
# COPY .npmrc ./

# Instalar TODAS las dependencias (incluidas dev) para poder generar Prisma Client
RUN npm install --legacy-peer-deps

# Copiamos el resto del código (incluye prisma/, src/, tsconfigs, etc.)
COPY . .

# Genera Prisma Client con la CLI de prisma (devDependency)
RUN npx prisma generate

# Compila Nest
RUN npm run build

# Podamos devDependencies para la imagen final
RUN npm prune --omit=dev

# Etapa final (runtime)
FROM node:18 AS runner
WORKDIR /usr/src/app
ENV NODE_ENV=production \
    PORT=3000

# Copiamos node_modules y dist ya construidos
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma
# Si tu app lee algunos archivos de la raíz (por ej. package.json), cópialos:
COPY --from=builder /usr/src/app/package*.json ./

# Exponemos el puerto
EXPOSE 3000

# Al arrancar el contenedor: aplica migraciones y arranca Nest
CMD sh -c "npx prisma migrate deploy && node dist/main.js"