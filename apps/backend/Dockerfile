# Usa una imagen base de Node.js
FROM node:20

# Establece el directorio de trabajo
WORKDIR /usr/src/app

# Copia los archivos de dependencias para aprovechar el caché de Docker
COPY package*.json ./

# Instala las dependencias
RUN npm install --legacy-peer-deps

# --- PASO CORREGIDO ---
# Copia la carpeta de Prisma ANTES de intentar usarla
COPY prisma ./prisma

# Ahora que el schema está disponible, genera el cliente de Prisma
RUN npx prisma generate

# Copia el resto del código fuente de tu aplicación
COPY . .

# Expone el puerto que usa tu aplicación
EXPOSE 3000

# Comando para iniciar la aplicación en modo desarrollo
CMD ["npm", "run", "start:dev"]