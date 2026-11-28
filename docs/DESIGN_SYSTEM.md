# DESIGN_SYSTEM.md — Primera Chamba

Sistema de diseño **mobile-first** para la PWA **Primera Chamba** (piloto en Tarija, Bolivia), orientado a lectura rápida de cotizaciones en `Bs` bajo luz natural en celular y escritorio.

## 1. Principios visuales

- **Claridad operativa:** en el comparador de ofertas, el precio en `Bs`, qué tareas cubre, disponibilidad, tipo de monto (`Confirmado`, `Estimación`, `Diagnóstico`) y reseñas relevantes del oficio deben leerse de un vistazo.
- **Sin ruido decorativo:** sin emojis como iconos estructurales (solo `lucide-react`), sin texto con gradientes, sin bordes gruesos decorativos en tarjetas ni kickers encima de encabezados.
- **Alineación numérica:** todos los montos en `Bs` usan `font-variant-numeric: tabular-nums`.
- **Accesibilidad:** contraste mínimo WCAG AA (4.5:1 texto normal, 3:1 texto grande/iconos), áreas táctiles mínimas de `44×44 px` en móvil, foco visible y soporte para `prefers-reduced-motion` y `prefers-color-scheme`.

## 2. Tokens CSS (`frontend/src/shared/styles/tokens/`)

| Archivo | Contenido |
|---|---|
| `colors.css` | Paleta de marca (`#a43716`, `#ff7946`, `#ffd16b`), superficies, bordes, textos y estados semánticos (claro y oscuro) |
| `typography.css` | Familias (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`), escala fluida `clamp()` y pesos |
| `spacing.css` | Escala de 4/8 px (`--space-1` a `--space-12`) y contenedor `max-width` |
| `radius-shadows.css` | Radios (`--radius-sm` a `--radius-full`) y sombras suaves con offset + blur |
| `motion.css` | Duraciones (`150ms`, `220ms`) y curva `cubic-bezier(0.22, 1, 0.36, 1)` |
| `breakpoints.css` | Custom media queries (`320`, `375`, `768`, `1024`, `1280`, `1536 px`) |

La entrada y las cabeceras de cada rol usan un fondo naranja a amarillo con texto oscuro. El directorio conserva tarjetas sobre fondo blanco cálido o carbón, con iconos por oficio. En ambas apariencias se indica el patrocinio de cada perfil y los anuncios llevan un rótulo propio.

## 3. Badges semánticos de cotización

| Tipo | Significado | Color base |
|---|---|---|
| `Precio confirmado` | Monto cerrado por el trabajo descrito | `--color-success` |
| `Estimación` | Monto aproximado sujeto a confirmación | `--color-warning` |
| `Visita de diagnóstico` | Costo inicial para revisar antes de cotizar final | `--color-info` |
| `Oferta integral` | Cubre todas las tareas de la solicitud | `--color-secondary` |
| `Por tarea` | Cubre una o varias tareas específicas | `--color-primary` |

## 4. Componentes base (`shared/components/ui/`)

- `Button`: variantes `primary`, `secondary`, `ghost`, `danger`; altura mínima `44px`.
- `Input` / `Textarea` / `Select`: `label` explícita, mensaje de error vinculado con `aria-describedby`.
- `Badge`: variantes `success`, `warning`, `info`, `neutral`, `brand`.
- `Card`: contenedor limpio con borde fino `--color-border` y padding fluido.
- `StateFeedback`: estados de carga, vacío y error con botón de reintentar.
