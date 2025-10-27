FROM node:20  
WORKDIR /usr/src/app

# solo copia los manifests para aprovechar cache
COPY package*.json ./

# Instala ignorando conflictos de peer deps
RUN npm install --legacy-peer-deps

# instala dependencias con pnpm (más rápido y consistente)
RUN pnpm install --frozen-lockfile --legacy-peer-deps

# Ahora copia el resto del código
COPY . .

EXPOSE 3000
CMD ["npm", "run", "start:dev"]