# Fuentes documentales del Generador IA

## Cómo se usan

La aplicación no reentrena los pesos del proveedor. Para generar una tarjeta, carga bajo demanda `public/normas/minsa_sources.txt`, busca las páginas más relacionadas con el tema y entrega hasta cuatro extractos al modelo. La respuesta guarda la norma y las páginas PDF recuperadas; Flashcards muestra el enlace oficial correspondiente.

El texto de ese índice se extrajo con PDFKit y se completó con OCR de Vision cuando una página no tenía texto seleccionable. Es texto de recuperación, no una transcripción certificada: revisar manualmente dosis, cifras y fechas antes de convertir cualquier extracto OCR en un dato memorizable. Si no hay extracto o fuente revisada, la IA debe dejar la referencia vacía.

## Copias incorporadas al índice

| Archivo | Documento identificado | Fuente oficial de referencia |
| --- | --- | --- |
| `oficiales/NTS_021_Categorizacion_MINSA_V03_texto.pdf` | NTS 021-MINSA/DGSP-V.03, categorización de establecimientos | [RM 546-2011-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/243402-546-2011-) |
| `oficiales/NTS_105_Salud_Materna_RM827_2013.pdf` | NTS 105-MINSA/DGSP-V.01, atención integral de salud materna | [RM 827-2013-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/198935-2013-minsa); [RM 686-2023-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/4440627-686-2023-minsa) |
| `oficiales/NTS_198_Control_Vectorial_2023.pdf` | NTS 198-MINSA/DIGESA-2023, vigilancia y control de Aedes aegypti | [RM 228-2023-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/3957960-228-2023-) |
| `oficiales/NTS_211_Dengue_Clinico_2024.pdf` | NTS 211-MINSA/DGIESP-2024, atención integral de pacientes con dengue | [RM 175-2024-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/5323501-175-2024-minsa) |
| `oficiales/NTS_242_Cadena_de_Frio_2026.pdf` | NTS 242-MINSA/DGIESP-2026, cadena de frío de vacunas y productos biológicos | [RM 074-2026-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/7650972-074-2026-sg-minsa) |

El índice registra páginas PDF, que pueden no coincidir con la numeración impresa dentro de cada norma. Una página PDF se cita solo cuando el recuperador incluye un extracto de esa página en el prompt.

## Esquema vigente de inmunizaciones

La norma vigente es la NTS 246-MINSA/DGIESP-2026, aprobada por la [RM 561-2026-MINSA](https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa). Esa resolución dejó sin efecto la NTS 196 y las RM 099-2023, 218-2024, 474-2025, 709-2025 y 403-2026. La página oficial publica dos partes de la NTS 246, pero sus enlaces al CDN responden `403 AccessDenied` desde este entorno; por eso la NTS 246 no se ha incorporado al índice local. El generador no debe usar las preguntas antiguas para construir calendarios, edades, dosis ni intervalos actuales. La NTS 196 y la RM 474 se movieron a `historicas/` y quedan fuera de la recuperación IA. La NTS 242 sí está disponible para preguntas de cadena de frío.

## Archivos que no se deben usar

Los PDF antiguos con estos nombres se conservan como referencia local, pero no se incluyen en el índice porque su contenido no coincide con el título:

- `NTS_021_MINSA_Categorizacion_Establecimientos.pdf`: el contenido es una guía de promoción de salud en instituciones educativas.
- `NTS_105_MINSA_Salud_Materna_Emergencias.pdf`: el contenido es una guía de promoción y vigilancia comunal.
- `NTS_196_MINSA_Esquema_Vacunacion_Completo.pdf`: el contenido es material sobre rondas de seguridad del paciente.

Los PDF locales de anemia (NTS 213) y tuberculosis (NTS 221) todavía requieren una extracción y validación OCR independiente; por ahora no se citan desde el recuperador documental.

## Otras fuentes del proyecto

- `TEMARIO/8412657-1-medicina-temario-evaluacion-serums-2026-ii.pdf`: temario oficial descargado de [Contenidos temáticos SERUMS 2026-II](https://www.gob.pe/institucion/minsa/informes-publicaciones/8412657-contenidos-tematicos-de-la-evaluacion-para-el-serums-2026-ii-por-carrera-profesional).
- `SERUMS_2026_II_Medicina_Oficial.pdf`: examen oficial del banco local.
- `src/data/normasClave.js`: apuntes seleccionados y datos cotejados para temas con citas normativas conocidas.
