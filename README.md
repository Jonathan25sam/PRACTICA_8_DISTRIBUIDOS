# Carnicería – Sistema distribuido con microservicios

Sistema de venta e inventario para una carnicería construido con **Spring Boot + Spring Cloud**, mensajería asíncrona con **RabbitMQ** y una **PWA en React**. Incluye registro con verificación por correo, inicio de sesión con **JWT** y recuperación de contraseña.

## Arquitectura

```
                    ┌──────────────────────┐
  PWA React  ─────► │  API Gateway :8080   │  (valida JWT, CORS, enrutamiento)
  (Vite :5173)      └──────────┬───────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
  ms-auth :8085         ms-ventas :8081  ──Feign──► ms-inventario :8082
  (MySQL, BCrypt,              │                    (H2 + data.sql)
   JWT)                        │
        │                      │
        └──────► RabbitMQ ◄────┘
                 (ventas.alertas.queue)
                      │
                      ▼
               ms-alertas :8084 ──► correo (SMTP Gmail)

  Todos los servicios se registran en Eureka Server :8761
```

| Servicio | Puerto | Responsabilidad |
|---|---|---|
| `eureka-server` | 8761 | Registro y descubrimiento de servicios |
| `api-gateway` | 8080 | Punto de entrada único; filtro JWT para todo lo que no sea `/api/auth/**` |
| `ms-auth` | 8085 | Registro, verificación de cuenta, login (JWT), recuperación de contraseña |
| `ms-inventario` | 8082 | Catálogo de cortes y stock |
| `ms-ventas` | 8081 | Consulta disponibilidad (OpenFeign) y registra compras; publica el ticket en RabbitMQ |
| `ms-alertas` | 8084 | Consume la cola y envía correos HTML (verificación, recuperación, ticket) |
| `pwa-carniceria` | 5173 | Frontend React + Tailwind instalable como PWA |

## Endpoints principales (vía Gateway)

| Método | Ruta | Auth |
|---|---|---|
| POST | `/api/auth/registrar` | No |
| GET | `/api/auth/confirmar?token=` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/olvide-password?email=` | No |
| POST | `/api/auth/resetear-password?token=` | No |
| GET | `/api/ventas/ver-disponibilidad` | Bearer JWT |
| POST | `/api/ventas/simular-compra` | Bearer JWT |
| GET / POST | `/api/inventario` | Bearer JWT |

## Seguridad de contraseñas

La política se valida en el **backend** (`ms-auth`, clase `PoliticaPassword`) y el frontend la refleja en tiempo real:

- Entre 10 y 72 caracteres (72 bytes es el límite real de BCrypt), con mayúscula, minúscula, número y símbolo.
- No puede contener el usuario ni el correo, secuencias (`1234`, `abcd`, `qwer`) ni un carácter repetido 3 veces.
- Rechaza contraseñas comunes aunque estén disfrazadas con *leetspeak* (`P@ssw0rd`, `C4rn1cer1a`).
- **Detección de contraseñas filtradas** con la API de *Have I Been Pwned* usando **k-anonimato**: solo se envían los primeros 5 caracteres del hash SHA-1, nunca la contraseña. Si el servicio no responde, el registro no se bloquea.
- El enlace de recuperación **caduca a los 30 minutos**, es de un solo uso y no permite reutilizar la contraseña actual.
- "Olvidé mi contraseña" responde igual exista o no el correo, para no revelar qué cuentas están registradas.
- Contraseñas guardadas con **BCrypt**; el frontend incluye un generador con `crypto.getRandomValues`.

Pruebas unitarias: `cd ms-auth && ./mvnw test -Dmaven.test.skip=false -Dtest=PoliticaPasswordTest`

## Tecnologías

Java 17 · Spring Boot · Spring Cloud (Eureka, Gateway, OpenFeign) · Spring Security · JJWT · Spring Data JPA · MySQL · H2 · RabbitMQ · Spring Mail · React · Vite · Tailwind CSS · vite-plugin-pwa

## Cómo ejecutarlo

### Requisitos
- JDK 17 o superior
- Node.js 20+
- MySQL 8 (puerto 3307 por defecto) con la base `primecuts_auth` (`database/init.sql`)
- RabbitMQ en `localhost:5672`

### Configuración
Las credenciales **no** están en el código. Copia el archivo de ejemplo y llena los valores:

```bash
cp .env.example .env
```

Cada servicio lee el `.env` de la raíz del repositorio (o variables de entorno del sistema).
`JWT_SECRET` debe tener al menos 32 caracteres (`openssl rand -base64 48`).
Para `MAIL_PASSWORD` se usa una [contraseña de aplicación de Gmail](https://myaccount.google.com/apppasswords).

### Orden de arranque
1. `eureka-server`
2. `ms-inventario`, `ms-auth`, `ms-ventas`, `ms-alertas`
3. `api-gateway`

Cada uno se levanta desde su carpeta con:

```bash
./mvnw spring-boot:run
```

### Frontend
```bash
cd pwa-carniceria
cp .env.example .env   # VITE_API_URL=http://localhost:8080
npm install
npm run dev
```

## Despliegue con Docker Compose

Todo el sistema (MySQL, RabbitMQ, Eureka, los 5 servicios, el frontend y Caddy) se levanta con un solo comando:

```bash
cp .env.example .env      # llenar JWT_SECRET, DB_PASSWORD, MAIL_*, PUBLIC_URL y SITE_ADDRESS
docker compose up -d --build
```

```
Internet ──► Caddy :80/:443 (HTTPS automático) ──► Nginx (PWA) ──/api──► API Gateway ──► microservicios
```

- Solo Caddy publica puertos (80 y 443). MySQL, RabbitMQ, Eureka y los microservicios quedan en la red interna de Docker.
- Nginx sirve la PWA y reenvía `/api/**` al Gateway, así el frontend y el API comparten dominio (sin CORS).
- Con `SITE_ADDRESS=tu-dominio.com` Caddy obtiene el certificado de Let's Encrypt automáticamente; con `:80` sirve solo HTTP.
- Cada JVM está limitada a 256 MB de heap para que todo el sistema funcione en una VM pequeña.

Desplegado en una máquina virtual Linux de **Microsoft Azure**.

## Autor
Diaz Torres Jonathan Samuel – Sistemas Distribuidos, ESCOM-IPN
