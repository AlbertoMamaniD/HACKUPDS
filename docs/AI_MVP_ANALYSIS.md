# Funciones de IA para el MVP de Primera Chamba en Tarija

La mejor función para sumar después de «Organizar con IA» es **«Explicar mi selección»** en el comparador de ofertas. El organizador transforma un relato en tareas cotizables. El comparador explica qué se compra con cada alternativa, qué falta y qué vale la pena confirmar. Juntas muestran el diferencial de Primera Chamba en una sola historia, desde «tengo que entregar mi departamento» hasta «sé qué cubre cada propuesta».

Si hay espacio para una tercera función, elegiría **«Preparar mi cotización»** para mostrar también el lado del prestador. Para una presentación centrada en la experiencia móvil, una **nota de voz que se convierte en borrador** puede sustituir esa tercera escena. Las cuatro ideas pueden empezar con modelos ya entrenados por API.

## Ideas ordenadas por prioridad

El impacto de demo y el esfuerzo son estimaciones cualitativas para la base actual. El esfuerzo incluye el estado de error, la revisión del usuario y la integración con las pantallas existentes.

| Función | Qué vería el usuario | Impacto en demo | Esfuerzo | Prioridad |
| --- | --- | --- | --- | --- |
| Explicar mi selección | Diferencias entre oferta integral y parciales, tareas pendientes y una pregunta concreta para el prestador | Alto | Bajo a medio | Primera ampliación |
| Preparar mi cotización | Una nota rápida se convierte en alcance, inclusiones, horario y tipo de monto editables | Alto si se muestra el rol prestador | Medio | Segunda ampliación |
| Preguntar lo que falta | Ante «necesito una mudanza», aparecen una o dos preguntas sobre piso, escalera o cantidad de muebles | Medio en pantalla, alto para mejorar pedidos | Bajo como extensión del organizador | Piloto temprano |
| Publicar por audio | Una nota de voz se transcribe y se convierte en solicitud editable | Muy alto en móvil | Medio | Alternativa para la demo |
| Describir una foto | La app describe lo visible y sugiere qué detalle conviene aclarar para cotizar | Alto | Medio a alto | Después de la demo |
| Buscar encargos por intención | «Busco limpieza el sábado cerca de Senac» activa filtros interpretados y muestra encargos compatibles | Medio | Medio | Cuando crezca el catálogo |
| Encontrar prestadores por tarea | Muestra candidatos para cada oficio y explica la coincidencia con los datos del perfil | Medio a alto | Medio | Cuando haya oferta activa suficiente |
| Resumir reseñas por oficio | Resume patrones de las reseñas de plomería y deja abrir los comentarios que los sustentan | Medio | Bajo a medio | Cuando haya suficientes reseñas |
| Preparar la coordinación | Arma una lista editable de horarios, orden de tareas y preguntas pendientes a partir de las ofertas elegidas | Medio | Medio | Después del comparador |
| Explicar métricas del piloto | Resume qué se movió en el embudo y qué valdría la pena medir en el siguiente período | Medio para el equipo | Bajo a medio | Después de contar con datos reales |
| Dar un rango orientativo en Bs | Sugiere un rango por oficio, zona y alcance con tamaño de muestra visible | Alto en pantalla | Alto por la dependencia de datos | Cuando haya historial comparable |

## Cómo se verían las funciones principales

### Explicar mi selección

En el caso de Senac, la integral del Equipo Chapaco figura como **estimación de Bs 360** y cubre fuga, muebles y limpieza en una visita. Plomería y mudanza parciales suman **Bs 205 confirmados** y dejan pendiente la limpieza. Al agregar limpieza por **Bs 115 confirmados**, las tres parciales cubren todo por **Bs 320** y requieren coordinar con tres prestadores. La diferencia es de **Bs 40 entre los montos mostrados**, con distinto grado de certeza. Son valores del caso precargado. [Ofertas de ejemplo](../backend/src/infrastructure/database/seeds/tarijaListingsSeed.ts#L185-L249)

El botón explicaría el estado actual y podría sugerir una pregunta como «¿Qué haría variar el monto estimado de la visita integral?». El modelo recibe cobertura, total, tipo de monto e inclusiones de las ofertas vigentes, además de las tareas pendientes. La respuesta se limita a explicar esos datos y citar las ofertas correspondientes. El comparador actual calcula cobertura y suma en Bs. Al cambiar la selección, la explicación se limpia hasta que el cliente vuelva a pedirla. [Comparador](../frontend/src/core/application/evaluateQuoteSelection.ts) · [Reglas del marketplace](PRODUCT_AND_DEMO.md)

### Preparar mi cotización

En el formulario del prestador, alguien escribe «Puedo el sábado de 9 a 11, Bs 110 fijos, llevo mantas y carretilla, cubro los tres muebles». La IA lo ordena en disponibilidad, alcance e inclusiones y recupera el monto y su tipo cuando figuran en la nota. El formulario pide confirmar las tareas y revisar los datos antes de enviar. Si el prestador escribió solo «puedo el sábado», conserva el texto disponible y deja el precio por completar. Esto ayuda a un prestador nuevo a presentar una oferta clara y comparable desde la primera chamba. [Formulario de cotización](../frontend/src/features/quotes/components/SubmitQuoteForm/SubmitQuoteForm.tsx) · [Envío de ofertas](../backend/src/application/use-cases/quotes/SubmitQuote.ts)

### Preguntar lo que falta

Después de organizar el relato, mostraría hasta dos preguntas si las respuestas pueden cambiar una cotización. Para la mudanza, «¿Desde qué piso hay que bajar los muebles?» puede cambiar cuántas personas hacen falta. Para limpieza, «¿Es todo el departamento o solo ciertas habitaciones?» cambia el alcance. Las respuestas se agregan al borrador y el cliente decide si aplicarlas. Si el pedido ya tiene suficiente detalle, puede publicar directamente.

### Publicar por audio y agregar una foto

**Audio.** Grabar o adjuntar un clip corto, mostrar la transcripción y pasarla al mismo flujo de borradores. La revisión permite corregir topónimos, fechas y números mal transcritos. Para la demo alcanza con voz en español y una opción visible para escribir el mismo relato si falla el micrófono o la red. La captura móvil y el envío del archivo son el trabajo adicional frente a la entrada de texto.

**Foto.** Para el caso del baño, mostrar una observación como «Se ve humedad debajo del lavamanos» y una pregunta como «¿Aparece agua al abrir el grifo?». Usaría la imagen para completar el relato. La causa, el diagnóstico técnico y el precio quedan a cargo del prestador. Audio e imagen pueden usar un proveedor multimodal con un modelo compatible. [Documentación de entradas multimodales de Gemini](https://aistudio.google.com/docs/get-started)

## Funciones que ganan valor con el piloto

- **Descubrimiento de encargos y prestadores.** Traducir el lenguaje libre a filtros de oficio, zona y modalidad. Mostrar solo perfiles y encargos existentes. Para prestadores, explicar coincidencias con señales observables, como oficio y zona. Confirmar disponibilidad con la oferta vigente. Los filtros del tablero ya dan una base para probar este recorrido en Tarija. [Tablero del prestador](../frontend/src/features/providers/pages/ProviderBoardPage/useProviderBoardPage.ts)
- **Reseñas por oficio.** Mostrar patrones ligados a comentarios concretos y el número de reseñas que los respaldan. Con una o dos reseñas, mostrar los comentarios y su recuento. Esta función ayuda cuando leer todas las opiniones ya cuesta tiempo. [Resumen de prestador](../backend/src/application/use-cases/providers/buildProviderSummary.ts)
- **Coordinación después de elegir.** Armar una lista editable a partir de los horarios declarados, con dependencias como realizar la limpieza después de mover los muebles. Los horarios ambiguos quedan pendientes de confirmar con el prestador. Se puede probar con la comparación de ofertas antes de agregar mensajería.
- **Notas del piloto.** Mostrar el período, el tamaño de muestra y las cifras calculadas por la app. Usar IA para redactar observaciones y preguntas que el equipo pueda verificar, por ejemplo «¿Las solicitudes de mudanza reciben dos ofertas tan seguido como las de limpieza?». El tablero ya trae tiempo hasta primera oferta, solicitudes con al menos dos ofertas y contrataciones integrales frente a combinadas. [Cálculo de métricas](../backend/src/application/use-cases/metrics/GetPilotMetrics.ts)
- **Rangos de precio.** Cuando haya suficientes cotizaciones comparables, calcular rangos por categoría y tipo de monto con reglas reproducibles. Mostrar cuántas cotizaciones los respaldan y dejar que la IA explique qué variables suelen cambiar el precio. Para la demo, usar los precios del caso precargado como ejemplos identificados.

## Integración incremental

1. **Agregar una operación de solo lectura para explicar ofertas.** Por ejemplo, `POST /api/v1/requests/:id/quote-explanation` recibe los IDs seleccionados y el contexto de la comparación. Express carga la solicitud, verifica la autorización del cliente y deriva los hechos de las ofertas vigentes antes de llamar al modelo. El backend conserva el control de totales y cobertura y valida con Zod la salida estructurada. Devolver referencias a ofertas existentes permite mostrar de dónde salió cada afirmación. [Arquitectura](ARCHITECTURE.md) · [Salidas estructuradas de Gemini](https://aistudio.google.com/docs/structured-output)
2. **Mostrar el resultado en el comparador.** Un botón bajo el resumen de selección, un estado breve de carga y una tarjeta con hasta tres puntos y una pregunta opcional. Una llamada por pulsación mantiene acotados costo y latencia. Si la red o el proveedor fallan, el usuario conserva las tarjetas, el total y la selección del comparador para seguir decidiendo.
3. **Reutilizar la integración para borradores y preguntas.** Cada flujo tiene su propio esquema y manda solo los campos necesarios. El proveedor y la clave quedan en Express. Para comparar alcanza con tareas, alcance, tipo de monto y disponibilidad. Direcciones exactas, contactos y datos de cuenta quedan fuera de la llamada. En audio y foto, la persona decide qué adjuntar y puede revisar lo que se extrae. [Regla de privacidad](DECISIONS.md#3-privacidad-progresiva-de-exactaddress-en-presenters)
4. **Probar antes de la demo.** Usar el caso de Senac, una tarea simple, una selección con cobertura incompleta, una visita de diagnóstico y una oferta que cambia durante la consulta. Comprobar también qué aparece ante una respuesta inválida o falta de conexión. Para voz, agregar un audio corto con «Senac» y un monto en Bs, y verificar que se puedan corregir en el borrador.

El costo variable se puede estimar como llamadas por sesión × costo medio por llamada. Para el piloto conviene registrar duración, fallos y uso del resultado por función. Esa medición permite decidir si merece la pena sumar audio o imagen, cuyo costo también depende de lo que se adjunte.

## Guion de dos minutos

1. **0:00–0:30.** Escribir o grabar «Entrego el depa el sábado, hay una fuga, tengo que bajar tres muebles y dejar todo limpio». Mostrar las tres tareas y corregir un detalle antes de aplicar el borrador.
2. **0:30–1:15.** Abrir el caso precargado de Senac, identificado como ejemplo. Marcar fuga y mudanza y pulsar «Explicar mi selección». Se ve la limpieza pendiente y se compara con la integral. Agregar limpieza y mostrar cómo el comparador actualiza el total y la cobertura.
3. **1:15–1:45.** Cambiar al rol de prestador y convertir una nota corta en una cotización editable, si esa función está lista. Con solo dos escenas implementadas, usar este tiempo para mostrar cómo las reseñas del oficio complementan la decisión.
4. **1:45–2:00.** Cerrar con «Contá el trabajo con tus palabras. Primera Chamba lo organiza para que distintos prestadores puedan cotizar y te explica qué estás eligiendo».

Para una demo con red inestable, tener a mano un ejemplo de explicación guardado y rotulado como **«Ejemplo de análisis»**. Las cotizaciones precargadas sirven para demostrar el comparador y la generación en vivo sirve para mostrar el aporte de la IA.

## Señales para decidir qué sigue

| Pregunta | Medición propuesta |
| --- | --- |
| ¿Organizar con IA facilita publicar? | Tiempo desde abrir el formulario hasta publicar, porcentaje de borradores aplicados y campos que más se corrigen |
| ¿La explicación ayuda a elegir? | Tiempo de decisión en escenarios equivalentes y porcentaje de usuarios que identifica cobertura y diferencia entre estimación y precio confirmado |
| ¿El borrador ayuda al prestador? | Tiempo hasta enviar la oferta, proporción con alcance completo y ediciones a los datos sugeridos |
| ¿La función es sostenible? | Latencia, proporción de respuestas inválidas o fallidas y costo por borrador aplicado o explicación consultada |

Para una prueba inicial, dar el mismo pedido a unas pocas personas, alternar el orden entre flujo manual y asistido, y preguntar qué incluye cada alternativa antes de que elijan. En un piloto con tráfico real, comparar también tiempo hasta primera oferta y solicitudes con dos o más cotizaciones por tipo de encargo. La decisión de ampliar la IA se apoya en si la gente publica más fácil, entiende mejor lo que contrata o cotiza con menos trabajo.
