# ETAPA 1: Construccion con Node.js
FROM node:22-alpine AS build
WORKDIR /app
# Copiamos los archivos de configuracion de dependencias
COPY package*.json ./
# Instalamos las librerias de React
RUN npm install --legacy-peer-deps
# Copiamos todo el codigo fuente
COPY . .
# URL del API Gateway; vacia = mismo dominio (Nginx reenvia /api)
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
# Compilamos el proyecto (Vite genera una carpeta llamada 'dist')
RUN npm run build

# ETAPA 2: Servidor Web de Produccion con Nginx
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copiamos la carpeta 'dist' generada en la etapa anterior hacia Nginx
COPY --from=build /app/dist /usr/share/nginx/html
# Exponemos el puerto 80 para tráfico web
EXPOSE 80
# Comando para mantener Nginx corriendo en primer plano
CMD ["nginx", "-g", "daemon off;"]

