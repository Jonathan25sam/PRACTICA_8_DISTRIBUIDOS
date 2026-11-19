# ETAPA 1: Compilacion y empaquetado
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app
# Copiamos el pom.xml y descargamos dependencias
COPY pom.xml .
RUN mvn dependency:go-offline
# Copiamos el codigo fuente y compilamos el .jar ignorando los tests para que sea mas rapido
COPY src ./src
RUN mvn clean package -DskipTests

# ETAPA 2: Ejecucion ligera
FROM eclipse-temurin:17-jre
WORKDIR /app
# Traemos solo el archivo .jar ya compilado de la etapa anterior
COPY --from=build /app/target/*.jar app.jar
# Puerto del servicio
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
