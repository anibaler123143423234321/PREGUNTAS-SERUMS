# Prompt para continuar el trabajo de Flashcards con Claude

Pega este prompt en Claude Code desde la raíz de `PREGUNTAS-SERUMS`:

```text
Continúa el trabajo de Flashcards en este repositorio. Primero revisa AGENTS.md, el skill `.agents/skills/design-taste-frontend/SKILL.md`, `git status` y el diff existente. Hay cambios de otras partes del proyecto en curso: consérvalos y limita tus ediciones a Flashcards y sus dependencias directas. No rehagas el trabajo desde cero.

## Objetivo

Termina una experiencia profesional de Flashcards que funcione en una sola pantalla en escritorio, tablet y celular. Debe ofrecer dos mazos claramente separados: preguntas oficiales y tarjetas generadas con IA.

## Lo que ya está implementado

- `src/components/Flashcards/Flashcards.jsx`: selector de mazo, generador IA de una tarjeta por vez, guardado local de tarjetas IA, filtros del banco oficial, navegación, calificación y citas en el reverso.
- `src/index.css`: estilos compactos; frente y reverso usan un panel de altura limitada con scroll interno para no empujar la navegación fuera de pantalla.
- `src/services/aiService.js`: recuperación por palabras clave de páginas OCR de documentos MINSA, envío de hasta cuatro extractos y referencias con página PDF.
- `src/data/referenceSources.js` y `src/data/normasClave.js`: catálogo y contexto de fuentes.
- `public/normas/minsa_sources.txt`: índice de texto de documentos MINSA.
- `normas_tecnicas/oficiales/`: copias identificadas de las NTS 021, 105, 198, 211 y 242.
- `normas_tecnicas/FUENTES.md`: auditoría, origen y límites de los documentos.

## Requisitos de diseño y comportamiento

1. Inspecciona el código y arregla defectos reales del trabajo existente antes de agregar componentes nuevos.
2. La tarjeta, los filtros, el generador IA y los controles deben mantener jerarquía clara y caber en un viewport de 1440×900, 1024×768, 768×1024 y 390×844. Si el texto de una explicación es largo, desplázalo dentro de la cara de la tarjeta; no cortes el panel ni escondas los botones de avance.
3. En móvil, deja controles cómodos para tocar, textos legibles y sin scroll horizontal de página. Conserva el scroll horizontal solo en filas de filtros que lo necesiten.
4. El generador debe permitir elegir área y escribir un tema, crear la tarjeta con `generateSingleQuestion`, mostrar espera/errores en español y guardar las tarjetas creadas. No dupliques la lógica de proveedor o de cuotas de `aiService.js`.
5. Conserva citas verificables. En el reverso muestra el documento, la cita y la página recuperada; no inventes páginas, numerales ni referencias. No afirmes que la aplicación reentrena el modelo: usa recuperación de documentos.
6. La norma vigente de inmunizaciones es la NTS 246-MINSA/DGIESP-2026, aprobada por RM 561-2026-MINSA, que dejó sin efecto la NTS 196 y sus modificatorias. El enlace oficial de la NTS 246 responde `403 AccessDenied` al intentar descargarlo desde este entorno. No cites la NTS 196 como vigente ni inventes dosis/calendarios de la NTS 246. La NTS 242 sí está en el índice para contenido de cadena de frío. Antes de añadir otro PDF, comprueba título, contenido y calidad OCR.
7. Evita cambios a login, dashboard o módulos que no sean necesarios para Flashcards.

## Cierre

Revisa visualmente el resultado con el gate de navegador definido por el skill, especialmente las cuatro resoluciones indicadas. Corrige cualquier texto ilegible, overflow, salto brusco de altura, fuente o control inaccesible. Ejecuta `npm run build` y `git diff --check`; no des por terminado el trabajo si el gate muestra defectos. Al final informa qué quedó implementado, qué documentos se pudieron citar y qué limita la fuente de NTS 246.
```
