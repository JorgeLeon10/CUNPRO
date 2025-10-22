FROM node:20

WORKDIR /usr/src/app

# Habilita PNPM dentro del contenedor
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copia SOLO los manifests para aprovechar la cache
# (asegúrate de tener pnpm-lock.yaml en apps/backend)
COPY package.json pnpm-lock.yaml ./

# Instala deps con PNPM (sin duplicar npm install)
RUN pnpm install --frozen-lockfile

# Copia el resto del código
COPY . .

# (Opcional) Genera Prisma Client si no lo haces en postinstall
# RUN pnpm prisma generate

EXPOSE 3000 5555
CMD ["pnpm", "start:dev"]
