# ARCHITECTURE.md — Primera Chamba

Arquitectura limpia en dos paquetes independientes (`backend/` y `frontend/`) comunicados por HTTP/JSON REST, con el frontend empaquetado como **PWA** (Vite + `vite-plugin-pwa`).

## 1. Backend (`backend/src/`)

Flujo de dependencias estricto: `domain` ← `application` ← `infrastructure` / `interfaces`.

- **`domain/`**: entidades (`ServiceRequest`, `RequestTask`, `Quote`, `JobAssignment`, `Review`, `ProviderProfile`, `PilotMetricEvent`), value objects (`MoneyBs`, `PriceType`, `ServiceCategory`, `CoverageScope`) y errores de dominio (`OverlappingTaskError`, `NotFoundError`, `ValidationError`, `ForbiddenError`, `ConflictError`). Cero dependencias externas.
- **`application/`**: puertos (`RequestRepository`, `QuoteRepository`, `JobRepository`, `ReviewRepository`, `ProviderRepository`, `PilotMetricRepository`, `UserRepository`) y casos de uso puros por feature (`requests`, `quotes`, `jobs`, `providers`, `reviews`, `metrics`, `auth`).
- **`infrastructure/`**:
  - `database/`: SQLite (`node:sqlite`) con migración automática de esquema y **seed** de Tarija al arrancar.
  - `repositories/`: implementaciones SQLite (y `:memory:` para tests rápidos).
  - `services/`: `ImageStoragePort` desacoplado con `CloudinaryImageStorage` (subida firmada REST v1_1 cuando existen credenciales `CLOUDINARY_*`) y `FallbackImageStorage` para desarrollo local sin llaves externas.
  - `config/`: validación de entorno con Zod (`env.ts`).
- **`interfaces/http/`**: rutas Express, validación Zod en el borde, controladores delgados, presenters (ocultan `exactAddress` a prestadores sin oferta aceptada) y `errorHandler` centralizado (`{ error: { code, message, details? } }`).

## 2. Endpoints principales (`/api/v1`)

| Método | Ruta | Propósito |
|---|---|---|
| `GET` | `/health` | Estado del servicio y DB |
| `GET` / `POST` | `/auth/demo-accounts`, `/auth/switch` | Cuentas demo y cambio de sesión/rol |
| `PUT` / `GET` | `/auth/me/avatar`, `/auth/storage-status` | Subida de foto de perfil vía `ImageStoragePort` (Cloudinary/fallback) |
| `GET` / `POST` | `/requests` | Listar solicitudes (filtro categoría/zona) o publicar nueva |
| `GET` | `/requests/:id` | Detalle de solicitud, tareas y ofertas (privacidad en `exactAddress`) |
| `POST` | `/requests/:id/quotes` | Enviar cotización (integral o por tareas, desglose y tipo de monto) |
| `POST` | `/requests/:id/accept-quotes` | Aceptar una oferta integral o combinación sin solapamiento (`409` si hay conflicto) |
| `POST` | `/jobs/:assignmentId/complete` | Cliente confirma realización del trabajo |
| `POST` | `/jobs/:assignmentId/reviews` | Cliente publica reseña vinculada al trabajo y su categoría |
| `GET` | `/providers/:id` | Perfil del prestador con reseñas priorizadas por categoría solicitada |
| `GET` | `/metrics/pilot` | Métricas del piloto en Tarija |

## 3. Frontend (`frontend/src/`)

- **`core/`** (sin React): tipos de dominio, funciones puras en `core/application` (`evaluateQuoteSelection` para cobertura, tareas pendientes, total en `Bs` y detección de solapamiento; `sortReviewsByCategory`) y cliente HTTP en `core/infrastructure`.
- **`features/`**: `auth`, `requests`, `quotes`, `jobs`, `providers`, `reviews`, `pilot-metrics`, cada una con `components/` (`.tsx` + `useX.ts` + `.module.css` + `index.ts`), `pages/`, `hooks/` y `services/`.
- **`shared/`**: `ui/`, `layout/` (navegación móvil inferior + cabecera web escritorio), `pwa/` (aviso de instalación y estado sin conexión) y tokens CSS.
