# DECISIONS.md — Decisiones técnicas

## 1. SQLite nativo/embebido detrás de puertos de repositorio
- **Decisión:** usar SQLite local (`node:sqlite` incluido en Node 24+ o `better-sqlite3`) detrás de interfaces `Repository` en `application/ports/`.
- **Por qué:** permite que el backend arranque a la primera en local y en demos de hackatón sin Docker ni bases externas, con `:memory:` para ejecutar todas las pruebas unitarias y de integración en milisegundos.
- **Reversibilidad:** al estar detrás de puertos, migrar a PostgreSQL solo requiere una nueva implementación en `infrastructure/repositories/`.

## 2. Prevención de solapamiento de tareas como invariante en backend y frontend
- **Decisión:** validar el no solapamiento tanto en `core/application/evaluateQuoteSelection.ts` (bloqueo visual instantáneo al seleccionar ofertas en el comparador) como en el caso de uso `AcceptQuotes` del backend (devolviendo `409 Conflict` / `OverlappingTaskError`).
- **Por qué:** evita inconsistencias si dos ofertas parciales compiten por la misma tarea o si se intenta combinar una integral con una parcial.

## 3. Privacidad progresiva de `exactAddress` en presenters
- **Decisión:** `RequestPresenter` solo incluye `exactAddress` para el cliente dueño de la solicitud o para un prestador que tenga una `JobAssignment` aceptada en esa solicitud; en el resto de vistas solo expone `zone` (o `Remoto`).
- **Por qué:** protege la seguridad y privacidad del hogar/negocio mientras compara cotizaciones abiertas.

## 4. PWA con App Shell cacheado y API `NetworkFirst` / `NetworkOnly`
- **Decisión:** usar `vite-plugin-pwa` cacheando assets estáticos y fuentes, pero manteniendo las consultas de solicitudes/cotizaciones con prioridad de red y un indicador claro cuando no hay conexión.
- **Por qué:** en móvil y web instalable es clave abrir rápido, pero nunca mostrar cotizaciones viejas como vigentes si no hay internet.

## 5. Cuentas demo con selector rápido + hash real en backend
- **Decisión:** incluir un selector ágil de perfiles demo (Cliente en Tarija, Prestador integral, Prestadores especialistas) respaldado por sesiones firmadas y contraseñas hasheadas en el seed.
- **Por qué:** cumple con seguridad básica sin frenar la demostración en vivo de los flujos cliente ↔ prestador.
