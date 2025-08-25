# Usa una imagen oficial de Node.js como base
FROM node:18

# Establece el directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# Copia los archivos de definición de paquetes
COPY package*.json ./

# Instala las dependencias del proyecto
RUN npm install

# Copia el resto del código de tu aplicación del backend
COPY . .

# Expone el puerto que usa tu aplicación NestJS para que sea accesible
EXPOSE 3000

# El comando para iniciar la aplicación en modo desarrollo
CMD ["npm", "run", "start:dev"]