# Primera Chamba — MVP Piloto Tarija (PWA)

> «Cuéntanos qué necesitas resolver, compara ofertas y elige quién lo hace, cuánto te cobra y cuándo puede ayudarte».

Plataforma web **PWA (Progressive Web App)** mobile-first para solicitar y ofrecer servicios y trabajos puntuales en **Tarija, Bolivia** (en `Bs` y con modalidad remota).

## Estructura del proyecto

- `backend/`: API REST en Node.js + TypeScript + Express + Zod + SQLite (`node:sqlite`), siguiendo arquitectura limpia (`domain`, `application`, `infrastructure`, `interfaces`).
- `frontend/`: PWA en React + TypeScript + Vite + CSS Modules + `vite-plugin-pwa`, siguiendo arquitectura limpia (`core/`, `features/`, `shared/`, `app/`).
- `docs/`: documentación de [arquitectura](docs/ARCHITECTURE.md), [decisiones](docs/DECISIONS.md), [sistema de diseño](docs/DESIGN_SYSTEM.md) y [producto y guion de demo](docs/PRODUCT_AND_DEMO.md).

## Cómo ejecutar en local

### 1. Backend (puerto 3001)

```bash
cd backend
npm install
npm run dev
```

Al arrancar, crea automáticamente la base SQLite en `backend/data/primera-chamba.sqlite` con los dos escenarios semilla de Tarija:
1. **Encargo simple:** *«Necesito que recojan un paquete esta tarde»* (2 ofertas comparables en `Bs`).
2. **Solicitud multitarea:** *«Entrego mi departamento el sábado»* (fuga, 3 muebles y limpieza final con 1 oferta integral y 3 ofertas parciales).

### 2. Frontend PWA (puerto 5173)

```bash
cd frontend
npm install
npm run dev
```

## Entrada con Google y modo demo

En local, abre [Primera Chamba](http://localhost:5173) y elige **Probar el modo demo** para explorar los dos roles con los datos de Tarija. Como trabajador puedes activar un boost de prueba de 24 horas y verlo en el directorio de empleador.

Para habilitar cuentas reales, crea un cliente OAuth de tipo **Aplicación web** en Google Cloud. Registra `http://localhost:5173/api/v1/auth/google/callback` como URI de redirección autorizada y copia su ID y secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en `backend/.env`. Reinicia el backend. En despliegue, sirve la app y `/api` en el mismo origen HTTPS y apunta `CORS_ORIGIN` y `GOOGLE_REDIRECT_URI` a ese origen.

Los avisos aparecen dentro de la app cuando hay solicitudes pendientes que coinciden con los oficios del trabajador. El boost demo y el anuncio interno permiten probar los espacios promocionales. Para publicar un anuncio entre perfiles, configura `DIRECTORY_AD_TITLE` y `DIRECTORY_AD_URL` con un enlace HTTPS.

## Verificación y pruebas

En `backend/` y `frontend/`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Para pruebas E2E en `frontend/` (con ambos servidores corriendo):

```bash
npm run test:e2e
```
