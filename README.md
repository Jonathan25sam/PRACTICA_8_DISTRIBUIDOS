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

## Autor
Diaz Torres Jonathan Samuel – Sistemas Distribuidos, ESCOM-IPN
