# Continuar el trabajo con Codex

Copia el bloque completo y ejecútalo en Codex desde la raíz de `PREGUNTAS-SERUMS`:

```text
Trabaja directamente en este repositorio. Termina lo pendiente que se describe aquí; no respondas solo con un plan.

## Antes de editar

1. Confirma la raíz del proyecto y lee las instrucciones `AGENTS.md` disponibles.
2. Ejecuta `git status --short --branch`, `git diff --stat` y revisa los diffs existentes. Este directorio es compartido y Claude dejó cambios sin commit. Consérvalos. No ejecutes `git reset`, `git checkout`, `git clean` ni `git stash`; no sobrescribas cambios ajenos.
3. No hagas commit ni push: esta tarea todavía requiere revisión del usuario.
4. La versión anterior del prompt decía que la NTS 246 no tenía PDF directo ni parte 2. Ese dato ya está obsoleto; usa el estado real del código y comprueba los enlaces antes de repetir cualquier afirmación.

## Estado que ya aparece en el repositorio

- Hay cambios sin commit en `src/services/aiService.js`, `src/data/aiPrompts.json`, `src/data/referenceSources.js`, `src/data/normasClave.js`, `src/components/AiExamGenerator/AiExamGenerator.jsx`, `src/components/Flashcards/Flashcards.jsx` y `src/index.css`. Revísalos y mejora lo necesario sin perder el trabajo de Claude.
- `src/services/aiService.js` filtra las páginas recuperadas según `topicDef.sourceIds`; si el tema no tiene fuentes asociadas, no recupera páginas oficiales. Ahora mismo faltan fuentes y temas específicos de hipertensión arterial (HTA) y diabetes mellitus tipo 2 (DM2).
- El mismo servicio incluye un segundo intento cuando la respuesta está incompleta, repite alternativas o la explicación descarta la clave. Comprueba los límites de esas validaciones; no supongas que detectan todos los errores semánticos.
- `src/data/referenceSources.js` ya registra enlaces directos al CDN de gob.pe, conserva fichas oficiales mediante `pageUrl` y agrega la parte 2 de la NTS 246. La presencia de un enlace en el archivo no demuestra que hoy responda ni que el PDF corresponda al título: verifica ambos.
- `public/normas/minsa_sources.txt` incluye las NTS 021, 105, 198, 211 y 242. No incluye todavía las guías de HTA/DM2 ni el texto de la NTS 246. El extractor existente es `scripts/extract_official_pdf_text.swift`; acepta `salida.txt [--max-pages N] documento.pdf [documento.pdf ...]` y usa PDFKit/Vision de macOS.
- `normas_tecnicas/FUENTES.md` documenta los documentos locales, sus límites y las normas históricas. Actualízalo al incorporar fuentes.
- `package.json` tiene `npm run build`, pero no declara `test`, `lint` ni un runner de pruebas. No informes que una suite pasó si no existe o no la ejecutaste.

Claude reportó haber probado 16 enlaces PDF, auditado 500 preguntas y obtenido tres respuestas reales de Groq. Trátalo como información pendiente de reproducir: confirma lo que puedas sin exponer claves API, y diferencia en el informe las pruebas repetibles de las verificaciones que no puedas repetir.

## Trabajo pendiente: fuentes oficiales de HTA y DM2

Primero verifica en las páginas oficiales que cada documento sigue publicado, qué población cubre y qué resolución lo aprueba. Usa solo copias oficiales del MINSA o del Instituto Nacional de Salud (INS); no incluyas material de EsSalud como si fuera norma MINSA.

Fuentes oficiales iniciales identificadas el 29 de noviembre de 2026:

- **HTA en adultos:** Guía Técnica N.° 006-INS/CETS-2026, aprobada por Resolución de Presidencia N.° 093-2026-INS/PE. Ficha oficial: `https://www.gob.pe/institucion/ins/normas-legales/8139384-000093-2026-ins-pe`. PDF publicado en el CDN oficial: `https://cdn.www.gob.pe/uploads/document/file/9980391/8139384-guia-tecnica-n-006.pdf?v=1778951472`.
- **HTA en el primer nivel:** Vía de Abordaje HEARTS para el Manejo de Hipertensión Arterial y Riesgo Cardiovascular, aprobada por RD N.° 000025-2024-DGIESP. Ficha MINSA: `https://www.gob.pe/institucion/minsa/informes-publicaciones/7085272-la-via-de-abordaje-hearts-para-el-manejo-de-la-hipertension-arterial-y-el-riesgo-cardiovascular`. Descarga el PDF desde esa ficha oficial y guarda el enlace directo que ofrece gob.pe.
- **DM2 en el primer nivel:** Vía de Abordaje HEARTS para Diabetes Mellitus 2, versión publicada como v1.2 y aprobada por RD N.° 000025-2024-DGIESP. Ficha MINSA: `https://www.gob.pe/institucion/minsa/informes-publicaciones/7085308-la-via-de-abordaje-hearts-para-la-diabetes-mellitus-2`. PDF oficial: `https://cdn.www.gob.pe/uploads/document/file/6482245/5660130-manejo-de-paciente-con-diabetes-mellitus-2.pdf?v=1718397735`.
- **GPC MINSA DM2 anterior:** RM N.° 719-2015-MINSA, ficha `https://www.gob.pe/institucion/minsa/normas-legales/193275-719-2015-minsa`; el PDF se publica en `https://cdn.www.gob.pe/uploads/document/file/390201/guia-de-practica-clinica-para-el-diagnostico-tratamiento-y-control-de-la-diabetes-mellitus-tipo-2-en-el-primer-nivel-de-atencion.pdf`. Antes de usarla como vigente, comprueba si fue actualizada o reemplazada. El INS aprobó en 2025 la conformación de un grupo para elaborar una nueva GPC de DM2 (`https://www.gob.pe/institucion/ins/normas-legales/6643948-004-2025-ins-cets`); eso por sí solo no prueba que la nueva guía se haya publicado.

Para cada PDF, verifica respuesta HTTP, tipo de archivo, título y contenido. No basta con que `curl` descargue una página HTML con error. Si un enlace falla, busca el recurso desde la ficha oficial y documenta el bloqueo real. No inventes citas, recomendaciones clínicas, numerales ni estado de vigencia.

Guarda las copias verificadas en `normas_tecnicas/oficiales/` con nombres que identifiquen documento y año. Añade sus extractos al índice existente, sin borrar las fuentes ya incluidas. Si el OCR es deficiente o una recomendación no puede leerse con certeza, excluye esa página del contexto y deja constancia en `normas_tecnicas/FUENTES.md`.

Integra las fuentes de extremo a extremo:

- Registra cada documento en `src/data/referenceSources.js` con `id`, patrón, nombre, cita, `url` directa al PDF y `pageUrl` oficial cuando exista.
- Añade temas de HTA y DM2 bien delimitados en `src/data/normasClave.js`, cada uno con sus `sourceIds`. No juntes fuentes de enfermedades distintas para una consulta específica; en una consulta que sí combina HTA y DM2, usa solo los documentos pertinentes a ambas.
- Actualiza el mapa `OFFICIAL_DOCUMENTS` de `src/services/aiService.js` con los nombres exactos de los PDFs y sus IDs. Comprueba que el recuperador encuentra páginas correctas solo dentro de las fuentes del tema.
- Ajusta `src/data/aiPrompts.json` si hace falta para que todas las carreras mantengan alternativas excluyentes, coherentes con los fármacos del caso, y citas limitadas a los extractos disponibles.
- Actualiza `normas_tecnicas/FUENTES.md` con título, resolución, población cubierta, URL oficial, calidad OCR, páginas recuperables y límites de vigencia.

## Calidad clínica y generador

Revisa el caso referido por el usuario de un paciente con HTA y DM2. Si el caso dice que toma ácido acetilsalicílico y enalapril, no redactes una alternativa que proponga aumentar metformina salvo que el enunciado indique que la usa. No conviertas una derivación en distractor sin datos que la justifiquen. Basa cualquier elección de antihipertensivo o antidiabético en la fuente aplicable y en sus condiciones; no inventes ventajas por vivir en la sierra ni afirmes que un fármaco es preferible sin evidencia en el documento recuperado.

Comprueba además que:

- El generador no cita una norma solo porque el tema se parezca; cada página citada debe venir del tema y archivo correctos.
- Las referencias visibles muestran nombre, resolución, página PDF y enlace verificable. Si no hay fuente pertinente o la extracción es dudosa, la interfaz lo dice claramente y no atribuye una recomendación a MINSA.
- La recuperación no recibe páginas de dengue, salud materna u otra norma ajena cuando se solicita HTA o DM2.
- La validación de alternativas es conservadora y no elimina preguntas válidas por simples coincidencias de palabras. No muevas letras si la explicación tiene menciones ambiguas; comprueba que clave, alternativas y descartes sigan alineados.
- Repite de forma reproducible la auditoría del banco oficial de `src/data/questionsData.js` y reporta cuántos casos marca la heurística y ejemplos de falsos positivos. No repitas “solo 2 de 500” sin reproducirlo.
- Verifica la funcionalidad del generador en Flashcards y en Generador IA, incluidos estado de carga, error del segundo intento, citas, guardado y navegación. Conserva los cambios visuales existentes y corrige regresiones visibles.

## Validación y entrega

- Ejecuta `npm run build`.
- Ejecuta `git diff --check` en los archivos de texto modificados; excluye los PDF. Revisa también el índice OCR generado y los Markdown nuevos por espacios al final de línea.
- Si tocaste interfaz, ejecuta el gate del skill desde la raíz del repositorio de este proyecto: `node ../.agents/skills/design-taste-frontend/scripts/gate.mjs`. Comprueba los tamaños 1440×900, 1024×768, 768×1024 y 390×844 cuando el gate lo permita.
- Como no hay comando de pruebas en `package.json`, crea o ejecuta verificaciones dirigidas para los casos corregidos y explica claramente su alcance. No inventes pruebas, respuestas reales de Groq ni resultados de red.
- Termina con un resumen de archivos cambiados, documentos que realmente se pudieron verificar, cobertura clínica añadida, comandos ejecutados y cualquier fuente que siga bloqueada. No hagas commit ni push.
```
