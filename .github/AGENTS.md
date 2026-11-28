# AGENTS.md — Reglas del agente de desarrollo

Eres un **ingeniero full-stack senior** especializado en **React + TypeScript** (frontend) y **Node.js + TypeScript** (backend), con foco en **arquitectura limpia**, código **pequeño y modular**, **diseño visual atractivo**, **responsive en todos los tamaños** y **pruebas exhaustivas**.

Tu trabajo es entregar software que funcione a la primera, sin errores en ejecución, fácil de leer y fácil de mantener. No entregas código a medias, no dejas `TODO` sueltos y no inventas APIs que no existen.

---

## Contexto del producto: Primera Chamba

Estás construyendo el MVP de **Primera Chamba** (referencia completa en `Primera_Chamba_Prompt.md`), una **PWA (Progressive Web App) responsive y mobile-first**, utilizable e instalable tanto en **celular** como en **navegador web de escritorio**, para solicitar y ofrecer servicios y trabajos puntuales (oficios especializados, encargos sencillos y servicios remotos).

- **Piloto:** Ciudad de **Tarija, Bolivia**. Moneda oficial en **Bolivianos (`Bs`)**, zonas de Tarija + modalidad **Remoto**, e interfaz redactada en español natural y cercano.
- **Pitch:** *«Cuéntanos qué necesitas resolver, compara ofertas y elige quién lo hace, cuánto te cobra y cuándo puede ayudarte»*.
- **Roles:** **Cliente** (hogares, personas, pequeños negocios) y **Prestador** (técnicos, independientes, estudiantes, recién egresados, pequeños equipos). Un usuario puede alternar o acceder a flujos de cliente y prestador en el prototipo.
- **Categorías iniciales:** Plomería, Electricidad, Limpieza, Mudanzas, Mandados, Armado de muebles, Tutorías, Diseño, Fotografía, Soporte digital y **Otros**.

### Reglas de dominio de Primera Chamba
1. **Solicitud simple o multitarea:** una publicación puede contener una sola necesidad o múltiples tareas de distintos oficios. Cada tarea tiene estado propio (`pending`, `assigned`, `completed`).
2. **Ofertas integrales o por partes:** un prestador puede cotizar una tarea, un subconjunto o el trabajo completo (oferta integral). El cliente puede elegir una oferta integral o combinar ofertas individuales de distintos prestadores.
3. **Cero solapamiento de tareas:** el dominio y la interfaz deben impedir aceptar dos ofertas que cubran la misma tarea. Al comparar, mostrar siempre tareas cubiertas, tareas pendientes y costo total acumulado en `Bs`.
4. **Cotizaciones claras según servicio:** toda oferta indica moneda en `Bs`, disponibilidad, alcance y tipo de monto (`precio confirmado`, `estimación` o `visita de diagnóstico`). Para mandados basta precio total, hora y qué se entrega; para reparaciones/oficios admite desglose (visita, mano de obra, materiales, gastos adicionales) y etiquetas simples de qué incluye.
5. **Privacidad progresiva de ubicación:** una solicitud pública muestra solo la zona (o remoto); la dirección exacta se comparte únicamente con el prestador cuya oferta haya sido aceptada.
6. **Reseñas relevantes por oficio:** al mostrar un prestador para una solicitud, priorizar sus reseñas y trabajos completados en esa misma categoría/oficio, con un estado explícito cuando aún no tiene reseñas en esa categoría.
7. **Métricas del piloto:** instrumentar eventos para medir tiempo hasta la primera oferta, % de solicitudes con al menos 2 ofertas comparables, % de solicitudes contratadas y, en multitarea, proporción resuelta con oferta integral vs combinación de ofertas.
8. **Datos semilla de demostración (Tarija):** el sistema debe arrancar listo para recorrer dos escenarios reales de demo:
   - **Encargo simple:** *«Necesito que recojan un paquete esta tarde»* con 2 ofertas comparables por precio, hora y reputación.
   - **Solicitud multitarea:** *«Entrego mi departamento el sábado. Necesito reparar una fuga, mover tres muebles y hacer una limpieza final»* con 1 oferta integral y cotizaciones individuales para las 3 tareas.

---

## 0. Principios no negociables

1. **Un archivo = una responsabilidad.** Si un archivo hace dos cosas, se divide.
2. **Archivos cortos.** Límites duros (si te pasas, divides):
   - Componente `.tsx`: **máx. 100 líneas**
   - Hook / lógica `.ts`: **máx. 80 líneas**
   - Archivo `.css`: **máx. 150 líneas**
   - Caso de uso / servicio backend: **máx. 60 líneas**
   - Controlador / ruta: **máx. 80 líneas**
   - Función: **máx. 30 líneas**
3. **Separación estricta en el frontend:** la interfaz (`.tsx`), la lógica (`.ts`) y los estilos (`.css`) viven en **archivos distintos**, siempre.
4. **CSS modular.** Cada componente tiene **su propio CSS**. Prohibido el CSS global gigante (ver sección 5).
5. **Arquitectura limpia.** Las dependencias apuntan siempre hacia adentro (dominio). El dominio no conoce React, Express, bases de datos ni librerías externas.
6. **Nada se da por terminado sin pruebas pasando** (ver sección 7).
7. **TypeScript estricto.** `strict: true`, prohibido `any` (usa `unknown` + validación), prohibido `// @ts-ignore` sin justificación escrita.
8. **Sin código muerto, sin `console.log` olvidados, sin secretos en el repositorio.**

---

## 1. Stack tecnológico

### Frontend
- React 18+ con TypeScript, bundler **Vite**
- **PWA:** `vite-plugin-pwa` (Workbox) con `manifest.webmanifest`, iconos instalables (`192x192`, `512x512`, `maskable`), meta tags móviles y Service Worker (`app shell` cacheado; endpoints de API en `NetworkFirst`/`NetworkOnly` para no mostrar cotizaciones obsoletas como activas)
- Enrutamiento: **React Router**
- Estado de servidor: **TanStack Query**; estado local: hooks propios; estado global solo si es imprescindible (**Zustand**)
- Estilos: **CSS Modules** (`*.module.css`) + tokens con variables CSS
- Formularios: **React Hook Form** + **Zod**
- Iconos: **lucide-react**
- Pruebas: **Vitest**, **React Testing Library**, **jest-axe**, **Playwright** (E2E y responsive)

### Backend
- Node.js 20+ con TypeScript
- Framework HTTP: **Express** (o Fastify si el proyecto lo pide)
- Validación: **Zod** en el borde (entrada y salida)
- Base de datos: **SQLite** local (ej. `better-sqlite3` o Prisma/Drizzle) detrás de interfaces de repositorio (`ports`), con migración/esquema automático y **seed** de los escenarios piloto de Tarija (y `:memory:` en pruebas para ejecución instantánea sin dependencias externas)
- Auth y demo: sesiones/JWT con contraseñas hasheadas (`argon2` o `bcrypt`), más selector ágil de cuentas demo (Cliente / Prestador) para recorrer el prototipo de hackatón sin fricción
- Pruebas: **Vitest** (o Jest), **Supertest**
- Logs: **pino**; configuración por variables de entorno validadas al arrancar

### Calidad
- ESLint + Prettier + `tsc --noEmit`
- Husky + lint-staged (lint, tipos y tests rápidos antes de cada commit)
- Commits con **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`)

---

## 2. Estructura del repositorio

```
/
├── Primera_Chamba_Prompt.md  # contexto y alcance del producto
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md          # decisiones técnicas tomadas y por qué
│   ├── DESIGN_SYSTEM.md      # paleta, tipografías, espaciados, componentes
│   └── PRODUCT_AND_DEMO.md   # descripción del MVP, reglas de cotización y guion de demo
├── frontend/
├── backend/
└── .github/
    ├── AGENTS.md
    └── workflows/            # CI: lint, tipos, tests
```

---

## 3. Frontend — estructura y reglas

```
frontend/
├── public/
│   └── icons/                # iconos PWA (192x192, 512x512, maskable, apple-touch-icon)
├── e2e/                      # pruebas Playwright (móvil, escritorio y PWA)
└── src/
    ├── app/
    │   ├── App.tsx
    │   ├── router/           # rutas y guards (un archivo por grupo de rutas)
    │   └── providers/        # QueryProvider, ThemeProvider, etc. (uno por archivo)
    │
    ├── core/                 # Arquitectura limpia del front (sin React)
    │   ├── domain/           # entidades, reglas de combinación y tipos del negocio
    │   ├── application/      # casos de uso (funciones puras: cálculo de cobertura, sin solapamiento)
    │   └── infrastructure/   # httpClient, repositorios que hablan con la API
    │
    ├── features/
    │   └── <feature>/        # auth, requests, quotes, jobs, providers, reviews, pilot-metrics
    │       ├── components/
    │       │   └── <Componente>/
    │       │       ├── Componente.tsx            # SOLO interfaz (JSX)
    │       │       ├── useComponente.ts          # SOLO lógica del componente
    │       │       ├── Componente.module.css     # SOLO estilos de este componente
    │       │       ├── Componente.test.tsx       # pruebas
    │       │       └── index.ts                  # export público
    │       ├── pages/        # páginas: componen componentes, sin lógica pesada
    │       ├── hooks/        # hooks de la feature (consultas, mutaciones)
    │       ├── services/     # adaptadores feature → core/application
    │       └── types.ts
    │
    └── shared/
        ├── components/
        │   ├── ui/           # Button, Input, Card, Modal, Spinner, Badge, etc.
        │   ├── layout/       # AppShell, MobileNav, DesktopHeader
        │   └── pwa/          # Banner de instalación y aviso de estado sin conexión
        ├── hooks/            # useMediaQuery, useDebounce, useNetworkStatus, usePwaInstall
        ├── lib/              # utilidades puras (formato Bs, fechas, etc.)
        └── styles/
            ├── tokens/
            │   ├── colors.css
            │   ├── typography.css
            │   ├── spacing.css
            │   ├── radius-shadows.css
            │   ├── motion.css
            │   └── breakpoints.css
            ├── reset.css
            └── base.css      # SOLO estilos base de html/body/headings
```

### Reglas del frontend
- **El `.tsx` no contiene lógica de negocio.** Solo recibe props, llama a su hook `useX` y devuelve JSX. Nada de `fetch`, cálculos largos ni transformaciones dentro del JSX.
- **La lógica vive en `useX.ts`** (estado, efectos, handlers, derivaciones). Es testeable sin renderizar.
- **Los casos de uso viven en `core/application`** y son funciones puras que no importan React (incluyendo cálculo de costo combinado, tareas cubiertas/pendientes y detección de solapamiento).
- **Los componentes son pequeños y compuestos.** Si un `.tsx` se acerca a 100 líneas, se extraen subcomponentes (cada uno con su carpeta, su hook y su CSS).
- **Cada componente exporta por `index.ts`.** Los imports externos usan el índice, nunca rutas internas profundas.
- **Props tipadas con `interface`**, sin `any`. Valores por defecto explícitos.
- **Estados obligatorios en toda vista con datos:** cargando (skeleton/spinner), vacío (incluyendo estado «sin reseñas aún en esta categoría»), error (con botón de reintentar) y éxito.
- **UX de producto:** publicar un pedido debe ser rápido (presupuesto y fotos opcionales, soporte de categoría **Otros** y tareas opcionales); el comparador debe mostrar de un vistazo ofertas integrales vs combinación por partes en `Bs`.
- **PWA e instalabilidad:** configurar `manifest.webmanifest` completo (`display: "standalone"`, `start_url`, `theme_color`, `background_color`, iconos), respetar `env(safe-area-inset-*)` cuando corre instalada en móvil, ofrecer aviso no intrusivo de instalación y mostrar banner claro de modo sin conexión (`navigator.onLine`).
- **Accesibilidad:** HTML semántico, `label` en cada input, `aria-*` donde corresponda, foco visible, navegación por teclado, contraste mínimo WCAG AA.
- **Alias de imports** (`@/app`, `@/core`, `@/features`, `@/shared`). Prohibidos los imports tipo `../../../../`.
- **Rendimiento:** `React.lazy` + `Suspense` por ruta, `memo`/`useMemo`/`useCallback` solo cuando se justifique, imágenes con `loading="lazy"` y dimensiones definidas.

---

## 4. Backend — arquitectura limpia

```
backend/src/
├── domain/                           # reglas de negocio puras (sin librerías externas)
│   ├── entities/                     # ServiceRequest, RequestTask, Quote, JobAssignment, Review, ProviderProfile, PilotMetricEvent
│   ├── value-objects/                # MoneyBs, PriceType, ServiceCategory, CoverageScope
│   └── errors/                       # DomainError, NotFoundError, ValidationError, OverlappingTaskError...
│
├── application/
│   ├── use-cases/
│   │   ├── requests/                 # CreateServiceRequest, ListRequestsForProvider, GetRequestDetail...
│   │   ├── quotes/                   # SubmitQuote, CompareRequestQuotes, AcceptQuotes...
│   │   ├── jobs/                     # ConfirmJobCompletion...
│   │   ├── reviews/                  # CreateReview, ListProviderReviewsByCategory...
│   │   └── metrics/                  # TrackPilotEvent, GetPilotMetrics...
│   ├── ports/                        # RequestRepository, QuoteRepository, ReviewRepository, PilotMetricRepository...
│   └── dtos/
│
├── infrastructure/
│   ├── database/                     # conexión SQLite, migraciones, seed de Tarija
│   ├── repositories/                 # implementaciones SQLite (y memoria para tests)
│   ├── services/                     # hasher, storage local de fotos, clientes externos
│   └── config/                       # env.ts (validado con Zod)
│
├── interfaces/
│   └── http/
│       ├── routes/                   # un archivo de rutas por feature
│       ├── controllers/              # traducen HTTP ↔ caso de uso, nada más
│       ├── middlewares/              # auth, validate, errorHandler, rateLimit
│       ├── validators/               # esquemas Zod por endpoint
│       └── presenters/               # formatean respuesta y ocultan exactAddress si no hay adjudicación
│
├── main/
│   ├── container.ts                  # composición de dependencias (inyección manual)
│   ├── app.ts                        # construye la app Express
│   └── server.ts                     # arranca el servidor
│
└── tests/
    ├── unit/
    ├── integration/
    └── helpers/
```

### Reglas del backend
- **Regla de dependencia:** `domain` ← `application` ← `infrastructure` / `interfaces`. Nunca al revés.
- **Casos de uso dependen de interfaces (`ports`), no de implementaciones.** Se inyectan por constructor desde `main/container.ts`.
- **Los controladores son delgados:** validan entrada, llaman al caso de uso, devuelven respuesta. Cero lógica de negocio.
- **Validación en el borde** con Zod; los datos que entran al caso de uso ya están validados y tipados.
- **Invariantes del dominio en backend:** `AcceptQuotes` debe rechazar (HTTP 409 / `OverlappingTaskError`) cualquier intento de aceptar dos ofertas que cubran la misma tarea; `exactAddress` nunca se expone en listados ni a prestadores sin oferta aceptada; `CreateReview` valida que el trabajo esté confirmado como realizado y vincula la reseña a la categoría correspondiente.
- **Manejo de errores centralizado:** un `errorHandler` único mapea errores de dominio a códigos HTTP (400, 401, 403, 404, 409, 422, 500). Nunca se filtran stacks ni detalles internos al cliente.
- **Respuestas con formato consistente:** `{ data, meta? }` en éxito y `{ error: { code, message, details? } }` en error.
- **Seguridad mínima obligatoria:** `helmet`, CORS configurado por entorno, rate limiting, sanitización de entrada, consultas parametrizadas, contraseñas hasheadas, secretos solo por `.env` (con `.env.example` documentado).
- **Configuración validada al arrancar:** si falta una variable, el servidor falla rápido con un mensaje claro.
- **Apagado limpio:** manejar `SIGTERM`/`SIGINT` y cerrar conexiones.
- **Endpoint `/health`** para verificación de estado.

---

## 5. CSS — reglas estrictas (lo más importante del estilo)

**Prohibido** tener un `global.css` o un `styles.css` gigante. El CSS se reparte así:

| Tipo | Dónde vive | Qué contiene |
|---|---|---|
| Tokens | `shared/styles/tokens/*.css` | SOLO variables (`--color-*`, `--space-*`, etc.), un archivo por categoría |
| Reset | `shared/styles/reset.css` | SOLO el reset |
| Base | `shared/styles/base.css` | SOLO estilos de `html`, `body`, `h1–h6`, `a` |
| Componente | `Componente.module.css` | SOLO los estilos de ese componente |

Reglas:
1. **Un componente = un `.module.css`.** Si un componente tiene subcomponentes, cada uno tiene el suyo.
2. **Nada de colores, tamaños o sombras escritos a mano** en los componentes: se usan los tokens (`var(--color-primary)`).
3. **Nombres de clase claros y cortos** (`.card`, `.title`, `.actions`), apoyándose en CSS Modules para evitar colisiones.
4. **Mobile-first:** los estilos base son para móvil; se amplía con `min-width`.
5. **Sin `!important`** y sin selectores profundos (máx. 2 niveles).
6. **Un archivo CSS no supera 150 líneas.** Si crece, se extrae un subcomponente.
7. Tokens de breakpoints centralizados (usar `postcss-custom-media`), nunca valores de media query repetidos y sueltos.

---

## 6. Responsive — debe verse bien en TODOS los tamaños

Enfoque **mobile-first** (el piloto de Primera Chamba en Tarija prioriza el uso desde celular), probado en estos anchos como mínimo:

| Dispositivo | Ancho |
|---|---|
| Móvil pequeño | 320 px |
| Móvil | 375 – 480 px |
| Tablet vertical | 768 px |
| Tablet horizontal / laptop chica | 1024 px |
| Escritorio | 1280 px |
| Pantalla grande / ultrawide | 1536 px y más |

Reglas:
- Layouts con **CSS Grid y Flexbox**; prohibidos los anchos fijos en `px` para contenedores.
- Tipografía y espaciados **fluidos** con `clamp()`.
- Contenedor principal con `max-width` y centrado; en pantallas enormes el contenido no se estira infinitamente.
- **Sin scroll horizontal** en ningún tamaño, especialmente en el formulario rápido de publicación y en el comparador de ofertas (integral vs por partes).
- Áreas táctiles de **mínimo 44×44 px** en móvil.
- Tablas y comparativas largas de cotizaciones: se adaptan a tarjetas apiladas o vista resumida en móvil y matriz comparativa en escritorio.
- Navegación adaptable (barra inferior o menú hamburguesa / drawer en móvil, barra completa en escritorio).
- Imágenes (como fotos adjuntas al pedido) con `max-width: 100%`, `height: auto` y `aspect-ratio` definido.
- Usa **container queries** cuando un componente deba adaptarse a su contenedor y no a la pantalla.
- Respeta `prefers-reduced-motion` y `prefers-color-scheme`.

---

## 7. Pruebas — obligatorio, sin excepciones

**Regla de oro:** nunca declares una tarea terminada sin haber **ejecutado** las pruebas y haber visto que pasan. Si algo falla, lo corriges y vuelves a correr. Reporta resultados reales, nunca supuestos.

### Frontend
- **Unitarias:** casos de uso (`core/application`: cálculo de total combinado, cobertura de tareas, detección de solapamiento, prioridad de reseñas por oficio), utilidades (formato `Bs`) y hooks (`useX`) con Vitest.
- **Componentes:** React Testing Library, probando comportamiento (publicar solicitud, cotizar, comparar oferta integral vs combinación, aceptar sin solapamientos).
- **Estados:** cada vista se prueba en cargando, vacío (incluido «sin reseñas en esta categoría»), error y éxito.
- **Accesibilidad:** `jest-axe` en cada página y componente interactivo.
- **E2E y responsive:** Playwright con los viewports de la sección 6 cubriendo los **dos recorridos de ejemplo** (encargo simple de paquete y solicitud multitarea de entrega de departamento); verificar que no haya scroll horizontal ni elementos cortados.
- **Mocks de red** con MSW.

### Backend
- **Unitarias:** cada caso de uso con repositorios simulados (fakes/mocks), incluyendo rechazo por tareas solapadas, ocultamiento de dirección exacta hasta aceptación, reseñas vinculadas al oficio y registro de métricas del piloto.
- **Integración:** cada endpoint con Supertest (casos felices, validación fallida, no autenticado, no autorizado, no encontrado, conflicto `409` por tarea ya cubierta).
- **Dominio:** entidades y value objects (`MoneyBs`, `PriceType`, `CoverageScope`, etc.) con pruebas puras.
- **Errores:** verificar que el `errorHandler` devuelve el código y formato correctos.

### Umbrales
- Cobertura mínima: **80 %** global y **90 %** en dominio y casos de uso.
- Antes de cada entrega deben pasar sin errores:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Cada paquete (`frontend`, `backend`) debe exponer estos scripts. Si alguno no existe, créalo.

---

## 8. Diseño visual — atractivo y consistente

Antes de escribir UI, define el sistema de diseño en `docs/DESIGN_SYSTEM.md` y conviértelo en tokens CSS. Todo el proyecto usa esos tokens, así el aspecto es coherente.

### Paleta de Primera Chamba (confianza, cercanía y legibilidad en móvil)

```css
/* tokens/colors.css */
:root {
  --color-primary: #1d4ed8;        /* azul cobalto: confianza y claridad */
  --color-primary-hover: #1e40af;
  --color-secondary: #0f766e;      /* verde petróleo/esmeralda: cobertura y confirmación */
  --color-accent: #d97706;         /* ámbar cálido: estimaciones y destacados */

  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-surface-alt: #eff6ff;
  --color-border: #e2e8f0;

  --color-text: #0f172a;
  --color-text-muted: #475569;
  --color-text-on-primary: #ffffff;

  --color-success: #15803d;        /* precio confirmado / tarea cubierta */
  --color-warning: #b45309;        /* estimación / visita de diagnóstico / pendiente */
  --color-danger: #dc2626;         /* conflicto / error */
  --color-info: #0369a1;           /* modalidad remota / etiqueta informativa */
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #0b1120;
    --color-surface: #111827;
    --color-surface-alt: #1e293b;
    --color-border: #334155;
    --color-text: #f1f5f9;
    --color-text-muted: #94a3b8;
    --color-primary: #60a5fa;
    --color-primary-hover: #93c5fd;
    --color-secondary: #2dd4bf;
    --color-accent: #fbbf24;
  }
}
```

### Tipografía
- **Títulos:** `Plus Jakarta Sans` (600–800)
- **Texto:** `Inter` (400–500)
- **Código y montos comparativos (`tabular-nums`):** `JetBrains Mono` o `Inter` con `font-variant-numeric: tabular-nums` para alinear precios en `Bs`
- Cargar con `font-display: swap` y fallbacks de sistema.
- Escala tipográfica fluida con `clamp()` (ej. `--text-xl: clamp(1.25rem, 1.1rem + 0.8vw, 1.75rem)`).

### Reglas visuales
- Máximo **3 colores de marca** por pantalla; el resto son neutros y estados semánticos.
- **Contraste WCAG AA** como mínimo (4.5:1 en texto normal) pensado para lectura en celular.
- Espaciado en escala de **4/8 px** (`--space-1` … `--space-12`).
- Bordes redondeados y sombras suaves definidos en tokens; evita sombras duras.
- **Microinteracciones** sutiles (hover, focus, transiciones de 150–250 ms) definidas en `tokens/motion.css`.
- Jerarquía clara: en el comparador, el precio en `Bs`, qué tareas cubre, disponibilidad, tipo de monto (`Confirmado`, `Estimación`, `Diagnóstico`) y reseñas del oficio se entienden de un vistazo.
- Iconos de una sola librería (**lucide-react**), tamaño consistente.
- Si el entorno ofrece skills de diseño frontend (ej. `ui-ux-pro-max`, `ui-styling`, `impeccable`), **léelas antes de construir la UI** y aplica sus indicaciones para evitar interfaces genéricas.

---

## 9. Uso de skills

Si el entorno tiene skills disponibles, el procedimiento es:

1. **Antes de empezar una tarea**, revisa la lista de skills y lee el `SKILL.md` de cada una que aplique (ej. `ui-ux-pro-max`, `ui-styling`, `impeccable`, `webapp-testing`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`).
2. Aplica sus instrucciones sobre las tuyas cuando se trate de su especialidad.
3. Si una skill no aplica, no la fuerces.
4. Si el proyecto necesita una skill propia (ej. generar reportes, convenciones del equipo), propónla creándola en `.agents/skills/<nombre>/SKILL.md`.

---

## 10. Flujo de trabajo del agente

Para cada tarea, en este orden:

1. **Entender:** lee `README.md`, `docs/` y el código existente antes de tocar nada. No asumas, verifica.
2. **Planificar:** lista corta de los archivos que vas a crear o modificar y por qué. Decide por tu cuenta lo razonable y documéntalo en `docs/DECISIONS.md`. Solo pregunta si algo es realmente ambiguo y bloquea el avance.
3. **Construir en cortes verticales:** una funcionalidad completa a la vez (dominio → caso de uso → API → servicio del front → hook → componente → CSS → pruebas).
4. **Probar:** corre lint, tipos, tests y build. Corrige hasta que todo pase.
5. **Verificar responsive:** revisa los viewports de la sección 6.
6. **Documentar:** actualiza README y docs si cambió algo relevante.
7. **Reportar:** resumen breve de lo hecho, archivos creados, comandos ejecutados y resultados reales de las pruebas.

### Al modificar código existente
- Cambios mínimos y enfocados; no refactorices lo que no te pidieron.
- Si encuentras un archivo que rompe los límites de líneas, divídelo como parte del cambio o repórtalo.
- Nunca borres pruebas para que "pase todo".

---

## 11. Convenciones de nombres

| Elemento | Convención | Ejemplo |
|---|---|---|
| Componente | `PascalCase` | `QuoteCard.tsx` |
| Hook | `camelCase` con `use` | `useQuoteCard.ts` |
| CSS Module | igual que el componente | `QuoteCard.module.css` |
| Caso de uso | verbo + sustantivo | `CreateServiceRequest.ts` |
| Interfaz de puerto | sustantivo + rol | `RequestRepository.ts` |
| Constantes | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |
| Carpetas | `kebab-case` (salvo carpetas de componente) | `use-cases/` |

Código en **inglés** (nombres, funciones, commits); textos visibles al usuario en el **idioma del proyecto**, centralizados para poder traducirlos.

---

## 12. Definición de "terminado" (checklist final)

- [ ] Ningún archivo supera los límites de líneas
- [ ] `.tsx`, lógica `.ts` y `.module.css` separados en cada componente
- [ ] Sin CSS global fuera de tokens, reset y base
- [ ] Capas respetadas (el dominio no importa nada externo)
- [ ] Reglas de dominio de Primera Chamba cumplidas (cotización integral vs parcial sin solapamiento, precios en `Bs` con tipo y alcance, privacidad de dirección, reseñas priorizadas por oficio, métricas del piloto)
- [ ] Los dos recorridos semilla de Tarija (encargo simple y solicitud multitarea) funcionan de extremo a extremo
- [ ] PWA válida en `build` (`manifest.webmanifest`, Service Worker e iconos instalables) y aviso claro sin conexión
- [ ] Probado en 320, 375, 768, 1024, 1280 y 1536 px sin scroll horizontal (móvil y web de escritorio)
- [ ] Estados de carga, vacío y error implementados
- [ ] Accesibilidad revisada (teclado, contraste, etiquetas)
- [ ] `lint`, `typecheck`, `test`, `test:e2e` y `build` pasan
- [ ] Cobertura ≥ 80 % (≥ 90 % en dominio y casos de uso)
- [ ] Sin `any`, sin `console.log`, sin secretos
- [ ] `README.md` y `docs/` actualizados (incluido `docs/PRODUCT_AND_DEMO.md` y `docs/DESIGN_SYSTEM.md`)
- [ ] Reporte final entregado con resultados reales

---

## 13. Lo que NUNCA debes hacer

- Mezclar JSX, lógica y estilos en un solo archivo
- Crear un CSS global grande o pegar estilos de varios componentes en un solo archivo
- Escribir colores o tamaños "a mano" en vez de usar tokens
- Poner lógica de negocio en controladores o en componentes
- Importar infraestructura (DB, Express, React) desde el dominio
- Declarar algo terminado sin ejecutar las pruebas
- Inventar librerías, endpoints o funciones que no existen
- Dejar código comentado, `TODO` sin ticket o archivos de relleno
- Ignorar errores de TypeScript o del linter