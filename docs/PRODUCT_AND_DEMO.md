# PRODUCT_AND_DEMO.md — Primera Chamba (MVP Piloto Tarija)

## 1. Descripción breve del producto

**Primera Chamba** es una PWA mobile-first pensada para **Tarija, Bolivia** que conecta a personas, hogares y pequeños negocios con prestadores locales o remotos (técnicos, independientes, estudiantes, recién egresados y pequeños equipos) para resolver trabajos puntuales.

> **Pitch:** «Cuéntanos qué necesitas resolver, compara ofertas y elige quién lo hace, cuánto te cobra y cuándo puede ayudarte».

En lugar de escribir por separado a varios contactos preguntando disponibilidad y precio, el cliente publica su necesidad **una sola vez** (como encargo simple o dividido en varias tareas). Los prestadores compatibles cotizan en **Bs** indicando alcance, disponibilidad y tipo de monto, y el cliente compara todas las propuestas juntas antes de elegir.

## 2. Flujo de cliente y prestador

### Cliente
1. **Publicar solicitud:** describe qué necesita, elige categoría (o **Otros**), indica zona en Tarija o modalidad **Remoto**, fecha/plazo y opcionalmente agrega tareas, fotos o presupuesto referencial. La dirección exacta permanece oculta.
2. **Comparar y elegir:** revisa cotizaciones juntas viendo precio en `Bs`, tipo de monto (`Precio confirmado`, `Estimación`, `Visita de diagnóstico`), qué cubre, disponibilidad y reseñas del prestador en ese oficio. Puede aceptar una **oferta integral** o combinar ofertas parciales sin solapar tareas.
3. **Confirmar y calificar:** tras aceptar, se comparte la dirección exacta al prestador elegido. Al finalizar, el cliente confirma el trabajo y deja una calificación y reseña vinculada a esa categoría.

### Prestador
1. **Explorar solicitudes:** filtra pedidos abiertos en su zona/remoto y especialidades.
2. **Enviar cotización:** cotiza una tarea, varias o toda la solicitud; define precio en `Bs`, tipo de monto, horario disponible y desglose simple o detallado (visita, mano de obra, materiales, gastos adicionales).
3. **Ejecutar y construir reputación:** al ser elegido recibe la dirección exacta, completa el trabajo y suma reseñas visibles primero en esa categoría.

## 3. Pantallas del MVP

1. **Inicio / Explorar:** entrada clara para publicar un pedido en segundos o pasar al tablero de prestador, más acceso directo a los recorridos activos en Tarija.
2. **Publicar solicitud (`/publicar`):** formulario rápido con opción simple o multitarea, zonas de Tarija/Remoto y categoría **Otros**.
3. **Tablero del prestador (`/prestador`):** listado de solicitudes abiertas con filtros y acceso directo a cotizar.
4. **Detalle y comparador de ofertas (`/solicitudes/:id`):** pantalla diferencial donde el cliente compara ofertas integrales vs combinación parcial, ve tareas cubiertas/pendientes, total en `Bs`, prevención automática de solapamiento y reseñas del oficio.
5. **Perfil del prestador (`/prestadores/:id`):** trabajos completados y reseñas filtradas por categoría solicitada (con estado explícito si aún no tiene reseñas en esa categoría).
6. **Métricas del piloto (`/metricas`):** tablero con tiempo hasta primera oferta, % con ≥ 2 ofertas comparables, % contratadas y proporción integral vs combinada.

## 4. Reglas para cotizar y combinar ofertas

- **Moneda y transparencia:** toda cotización se expresa en `Bs` y declara si es `Precio confirmado`, `Estimación` o `Visita de diagnóstico`.
- **Desglose adaptativo:** encargos sencillos muestran precio total, hora y entrega; oficios/reparaciones pueden detallar visita, mano de obra, materiales y gastos adicionales.
- **Cobertura sin duplicados:** cada tarea dentro de una solicitud puede ser adjudicada como máximo a **una** oferta. Si dos ofertas cubren una misma tarea, no pueden seleccionarse juntas.
- **Comparación integral vs por partes:** el comparador permite alternar entre una oferta integral y la suma de ofertas individuales, mostrando el total en `Bs` y las tareas pendientes.

## 5. Guion corto para la demo (2 minutos)

1. **Contexto y publicación rápida (25 s):** mostrar la PWA en móvil con el pitch. Entrar al **Recorrido 1 (Encargo simple)**: *«Necesito que recojan un paquete esta tarde»* (zona Central → Mercado Campesino, Tarija). Mostrar cómo dos prestadores enviaron ofertas claras con precio en `Bs`, hora y reputación en Mandados, y elegir una.
2. **El diferencial multitarea (50 s):** abrir el **Recorrido 2**: *«Entrego mi departamento el sábado. Necesito reparar una fuga, mover tres muebles y hacer una limpieza final»* (zona Senac, Tarija).
   - Comparar **1 oferta integral** frente a **3 ofertas individuales**.
   - Seleccionar dos parciales y mostrar cómo la app calcula en tiempo real las tareas cubiertas, qué tarea falta (`Limpieza final`) y el total en `Bs`, bloqueando automáticamente cualquier oferta que se solape con una tarea ya seleccionada.
   - Mostrar que las reseñas de cada prestador priorizan su oficio específico (ej. plomería vs mudanzas) y muestran un aviso claro si aún no tiene reseñas en esa categoría.
3. **Cierre del ciclo y métricas del piloto (45 s):** aceptar la combinación elegida (revelando la dirección exacta solo a los elegidos), marcar un trabajo como completado, dejar una reseña vinculada al oficio y abrir `/metricas` para mostrar cómo se evalúa la hipótesis del piloto en Tarija.
