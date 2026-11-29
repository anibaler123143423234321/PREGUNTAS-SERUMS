// Normas clave del examen SERUMS de Medicina para el Generador IA.
//
// Sale del análisis de los 5 exámenes oficiales del banco (2024-II a 2026-II, 500 preguntas):
// qué temas vienen y con qué peso en los dos últimos procesos (2026-I y 2026-II).
//
// Regla: aquí solo van datos verificados, tomados del texto legible de la norma o de las
// claves oficiales del MINSA. Para los temas sin norma legible en el proyecto, la IA recibe
// como ejemplo preguntas oficiales del tema con su clave (ver buildNormContext).
//
// Las fuentes locales deben pasar una revisión de título y texto antes de usarse como contexto.
// Ver normas_tecnicas/FUENTES.md: algunos PDF existentes tienen nombres que no corresponden
// al documento; por ahora se priorizan los datos revisados de este archivo y las fuentes oficiales enlazadas.
import { QUESTIONS_DATA } from './questionsData';
import { TREND_TOPIC_SUGGESTIONS } from './trendTopicSuggestions';
import { REFERENCE_SOURCES } from './referenceSources';

export const NORM_TOPICS = [
  {
    id: 'dengue_vectorial',
    label: 'Dengue: escenarios y control vectorial',
    topic: 'Dengue: escenarios epidemiológicos, índice aédico y control vectorial del Aedes aegypti',
    norma: 'NTS N° 198-MINSA/DIGESA-2023 (RM N° 228-2023/MINSA), vigilancia entomológica y control de Aedes aegypti',
    sourceIds: ['nts198'],
    category: 'salud_publica',
    // 2026-II: 7 preguntas de dengue (el máximo del banco), casi todas de vigilancia, control vectorial y promoción
    weight: 8,
    normative: true,
    match: /dengue|aedes|vector|entomol|[ií]ndice a[ée]dico|ovitramp|larvi|wolbachia|albopictus|nebuliz/i,
    specific: /aedes|vector|entomol|[ií]ndice a[ée]dico|ovitramp|larvi|escenario|wolbachia|albopictus|nebuliz|cerco/i,
    examplesRequire: /dengue|aedes/i,
    examplesMatch: /aedes|vector|entomol|[ií]ndice a[ée]dico|ovitramp|larvi|escenario|wolbachia|sala situacional|intersectorial|alianzas|prevenci[oó]n del dengue|brote de dengue/i,
    trend: 'En 2026-II el dengue subió a 7 preguntas (el máximo de los 5 procesos) y solo 1 fue de manejo clínico: el resto fue de escenarios, control vectorial, vigilancia y promoción.',
    datos: [
      'Escenario I: localidad sin presencia del vector y sin casos.',
      'Escenario II: localidad con presencia de Aedes aegypti y sin casos autóctonos (puede tener casos importados).',
      'Escenario III: localidad con presencia del vector y casos autóctonos de dengue; si la transmisión se limita a una unidad geográfica en un tiempo determinado, es escenario III - brote.',
      'Índice aédico (IA): porcentaje de viviendas inspeccionadas positivas a larvas o pupas de Aedes aegypti.',
      'Riesgo entomológico según IA: bajo menor de 1 %; mediano de 1 a menos de 2 %; alto 2 % o más.',
      'Índice de ovitrampas positivas (IOP) = ovitrampas positivas / total de ovitrampas x 100.',
      'El control larvario (focal) se hace en el 100 % de las viviendas de la localidad; el larvicida de las claves recientes es el pyriproxyfen (antes se usaba temefós).',
      'Escenario II: encuesta entomológica, control larvario y evaluación post-intervención; si se detectan casos importados se añade control del vector adulto focalizado.',
      'Escenario III: control larvario más control del vector adulto con aplicación espacial (nebulización); sin un buen control focal la nebulización no tiene impacto.',
      'La evaluación post-control se hace dentro de la semana siguiente y se espera dejar el IA en bajo riesgo.',
      'Las acciones con el alcalde y la comunidad para eliminar criaderos son acciones intersectoriales; la sala situacional de dengue se usa para promover políticas públicas saludables.'
    ]
  },
  {
    id: 'dengue_clinico',
    label: 'Dengue: grupos A, B1, B2 y C',
    topic: 'Dengue: clasificación clínica, signos de alarma y manejo por grupos A, B1, B2 y C',
    norma: 'NTS N° 211-MINSA/DGIESP-2024 (RM N° 175-2024/MINSA), atención integral del paciente con dengue',
    sourceIds: ['nts211'],
    category: 'medicina_interna',
    weight: 4,
    normative: false,
    match: /dengue/i,
    specific: /signos? de alarma|grupo (a|b1|b2|c)\b|hidrataci|uviclin|hemat[oó]crito|plaquet|dengue grave|choque|shock/i,
    examplesExclude: /aedes aegypti, con casos|vector|entomol|[ií]ndice a[ée]dico|ovitramp|larvi|escenario|wolbachia|sala situacional|intersectorial|alianzas|prevenci[oó]n del dengue/i,
    trend: 'En 2024-II casi todo el dengue fue clínico (grupos, signos de alarma, hidratación); en 2026 bajó a 1 o 2 preguntas por proceso.',
    datos: [
      'Clasificación: dengue sin signos de alarma, dengue con signos de alarma y dengue grave.',
      'Signos de alarma: dolor abdominal intenso y continuo, vómitos persistentes, acumulación de líquidos, sangrado de mucosas, letargia o irritabilidad, hepatomegalia mayor de 2 cm y aumento progresivo del hematocrito.',
      'Grupo A: sin signos de alarma ni condición asociada; manejo ambulatorio con hidratación oral (clave 2026-I: adulto sin factores de riesgo con fiebre, cefalea, mialgias y dolor retroocular).',
      'Grupo B1: sin signos de alarma pero con condición asociada o riesgo social; observación (clave 2024-II: la gestante con dengue va al grupo B1).',
      'Grupo B2: con signos de alarma; hidratación endovenosa con solución salina 0,9 % a 10 ml/kg en 1 hora, en UVICLIN u hospital (clave 2024-II).',
      'Grupo C: dengue grave (choque, sangrado grave o compromiso grave de órganos); manejo de emergencia y referencia.',
      'Contraindicados los AINE y la vía intramuscular; la fiebre se maneja con paracetamol.',
      'Tras la vacuna contra el dengue, la persona permanece 30 minutos en el área de reposo (clave 2026-I).',
      'En fallecidos con dengue probable, las muestras de hígado, bazo y ganglios linfáticos se toman antes de las 24 horas (clave 2026-II).',
      'Aedes aegypti pica preferentemente al amanecer y al atardecer (clave 2025-I).'
    ]
  },
  {
    id: 'categorizacion',
    label: 'Categorización de EESS',
    topic: 'Categorización de establecimientos de salud I-1 a I-4 y su capacidad resolutiva',
    norma: 'NTS N.° 021-MINSA/DGSP-V.03 (RM N.° 546-2011-MINSA), Categorías de Establecimientos del Sector Salud',
    sourceIds: ['nts021'],
    category: 'gestion_aps',
    weight: 3,
    normative: true,
    match: /categor[ií]a|categorizaci|\bI-[1-4]\b|capacidad resolutiva|cartera de servicios|\bUPSS\b/i,
    examplesMatch: /categorizaci|cartera de servicios|\bUPSS\b|nivel(?:es)? de categor/i,
    trend: 'Entre 1 y 3 preguntas por proceso: quién asigna la categoría, UPSS y cartera de servicios de I-1 a I-4.',
    datos: [
      'NTS 021, numeral 5.3: todos los establecimientos públicos, privados y mixtos deben ser categorizados por la autoridad sanitaria regional o su equivalente en Lima Metropolitana.',
      'NTS 021, numeral 5.5: las categorías se basan en UPSS mínimas y actividades obligatorias; pueden incrementarse las UPSS por demanda si se verifican las condiciones de calidad y seguridad, sin que ello implique necesariamente cambiar de categoría.',
      'NTS 021, numeral 5.6: un establecimiento puede realizar actividades de categorías inmediatamente superiores según la demanda, si la autoridad sanitaria verifica las condiciones de calidad y seguridad.'
    ]
  },
  {
    id: 'inmunizaciones',
    label: 'Inmunizaciones y cadena de frío',
    topic: 'Esquema nacional de vacunación, cadena de frío y ESAVI',
    norma: 'NTS N.° 246-MINSA/DGIESP-2026 (RM N.° 561-2026-MINSA), Esquema Nacional de Inmunizaciones; NTS N.° 242-MINSA/DGIESP-2026 para cadena de frío',
    sourceIds: ['nts246', 'nts242'],
    category: 'pediatria',
    // El tema que más creció: 2, 2, 4, 6 y 9 preguntas de 2024-II a 2026-II
    weight: 9,
    normative: true,
    match: /vacun|inmuniz|esavi|cadena de fr[ií]o|\bBCG\b|pentavalente|antipolio|\bSPR\b|neumococ|rotavirus|\bVPH\b/i,
    trend: 'Es el tema que más creció: 2 preguntas en 2024-II, 6 en 2026-I y 9 en 2026-II.',
    datos: []
  },
  {
    id: 'salud_materna',
    label: 'Emergencias obstétricas',
    topic: 'Salud materna: control prenatal, preeclampsia, hemorragia posparto y emergencias obstétricas',
    norma: 'NTS N.° 105-MINSA/DGSP-V.01 (RM N.° 827-2013-MINSA), Atención Integral de Salud Materna y sus modificatorias',
    sourceIds: ['nts105'],
    category: 'gineco_obstetricia',
    weight: 8,
    normative: false,
    match: /gestante|embaraz|preeclampsia|eclampsia|hemorragia pos ?parto|prenatal|puerper|sulfato de magnesio|parto|c[oó]digo rojo|aborto/i,
    trend: '12 preguntas en 2025-II, 16 en 2026-I y 6 en 2026-II.',
    datos: []
  },
  {
    id: 'tuberculosis',
    label: 'Tuberculosis (NTS 221)',
    topic: 'Tuberculosis: detección, diagnóstico y tratamiento según la NTS 221-2024',
    norma: 'NTS N° 221-MINSA/DGIESP-2024 (RM N° 894-2024/MINSA), prevención y control de la tuberculosis',
    sourceIds: ['nts221'],
    category: 'medicina_interna',
    weight: 5,
    normative: false,
    match: /tuberculos|\bTBC\b|\bTB\b|baciloscop|genexpert|xpert|isoniac|rifampic|sintom[aá]tico respiratorio/i,
    trend: 'Subió de 1 pregunta en 2024-II a 3 o 4 por proceso desde 2025-II.',
    datos: []
  },
  {
    id: 'anemia',
    label: 'Anemia (NTS 213)',
    topic: 'Anemia: suplementación preventiva y tratamiento con hierro según la NTS 213-2024',
    norma: 'NTS N° 213-MINSA/DGIESP-2024 (RM N° 251-2024/MINSA), prevención y control de la anemia por deficiencia de hierro',
    sourceIds: ['nts213'],
    category: 'pediatria',
    weight: 5,
    normative: false,
    match: /anemia|hierro|ferroso|polimaltos|micronutriente|hemoglobina/i,
    trend: 'Constante: 5 preguntas en 2026-I y 4 en 2026-II.',
    datos: [
      'La hemoglobina se ajusta por altitud en zonas por encima de 500 msnm.',
      'Suplementación preventiva en el menor de 6 meses: prematuro o con bajo peso al nacer desde los 30 días hasta los 5 meses 29 días; nacido a término con buen peso desde los 4 meses; 2 mg/kg/día de hierro (sulfato ferroso o complejo polimaltosado férrico).',
      'De 6 a 11 meses sin anemia (Hb de 10,5 g/dL o más): hierro 2 mg/kg/día o micronutrientes, diario por 6 meses continuos.',
      'De 12 a 23 meses: Hb a los 12 meses; sin anemia, descanso de 3 meses y nueva Hb; si sigue sin anemia, suplementación por 6 meses.',
      'De 24 a 59 meses sin anemia (Hb de 11 g/dL o más): de 24 a 35 meses durante 6 meses y de 36 a 59 meses durante 3 meses, diario.',
      'De 5 a 11 años sin anemia (Hb de 11,5 g/dL o más): 60 mg de hierro elemental diario por 3 meses al año.',
      'Adolescente y mujer en edad fértil sin anemia (Hb de 12 g/dL o más): 60 mg de hierro elemental + 400 µg de ácido fólico, 2 veces por semana por 3 meses cada año.',
      'Gestante: desde la semana 14, previo descarte de anemia, 60 mg de hierro elemental + 400 µg de ácido fólico hasta 30 días posparto; si inicia la atención prenatal después de las 32 semanas, 120 mg + 800 µg.',
      'Tratamiento de la anemia en el menor de 6 meses nacido a término: 3 mg/kg/día (máximo 40 mg/día) por 6 meses continuos; al terminar, suplementación preventiva según la edad.',
      'Sulfato ferroso en gotas: 1 gota = 1,25 mg de hierro elemental; complejo polimaltosado férrico en gotas: 1 gota = 2,5 mg.'
    ]
  },
  {
    id: 'vih_its',
    label: 'VIH, sífilis e ITS',
    topic: 'VIH, sífilis e infecciones de transmisión sexual: tamizaje, profilaxis y tratamiento',
    norma: 'Normas técnicas del MINSA de VIH e ITS vigentes',
    category: 'medicina_interna',
    weight: 4,
    normative: false,
    match: /\bVIH\b|\bsida\b|s[ií]filis|\bITS\b|hepatitis B|\bPrEP\b/i,
    trend: '5 preguntas en 2025-II y en 2026-I; 2 en 2026-II.',
    datos: []
  },
  {
    id: 'salud_mental',
    label: 'Salud mental y violencia',
    topic: 'Salud mental en el primer nivel: depresión, riesgo suicida y violencia',
    norma: 'Normas y guías del MINSA de salud mental comunitaria vigentes',
    category: 'salud_publica',
    weight: 3,
    normative: false,
    match: /salud mental|depresi[oó]n|suicid|violencia|ansiedad|psic[oó]tic/i,
    trend: 'Entre 1 y 7 preguntas por proceso.',
    datos: []
  }
];

// Sugerencias para el campo "Tema" del generador y para la portada pública.
export { TREND_TOPIC_SUGGESTIONS };

// Resto del temario SERUMS de Medicina (las 5 áreas): para que la IA no se quede en pocos temas
export const TEMARIO_TOPICS = [
  { label: 'Vigilancia y brotes', topic: 'Vigilancia epidemiológica, notificación y estudio de brote en el primer nivel' },
  { label: 'Canal endémico', topic: 'Interpretación del canal endémico: zonas de éxito, seguridad, alerta y epidemia' },
  { label: 'Funciones esenciales de salud pública', topic: 'Funciones esenciales de salud pública y determinantes sociales de la salud' },
  { label: 'Promoción de la salud', topic: 'Promoción de la salud: municipios, comunidades e instituciones educativas saludables' },
  { label: 'Residuos sólidos y bioseguridad', topic: 'Manejo de residuos sólidos hospitalarios y bioseguridad en el establecimiento' },
  { label: 'Gestión: POI, PEI y RIS', topic: 'Instrumentos de gestión del establecimiento (POI, PEI) y Redes Integradas de Salud' },
  { label: 'Referencia y contrarreferencia', topic: 'Sistema de referencia y contrarreferencia en el primer nivel de atención' },
  { label: 'Calidad y seguridad del paciente', topic: 'Calidad de atención, seguridad del paciente y auditoría en salud' },
  { label: 'EDA y deshidratación', topic: 'Enfermedad diarreica aguda: evaluación de la deshidratación y planes A, B y C' },
  { label: 'IRA y neumonía', topic: 'Infección respiratoria aguda y neumonía en el niño: signos de peligro y manejo' },
  { label: 'CRED y desarrollo infantil', topic: 'Control de crecimiento y desarrollo del niño y consejería nutricional' },
  { label: 'Accidente ofídico', topic: 'Accidente ofídico: clasificación y uso del suero antiofídico' },
  { label: 'Loxoscelismo', topic: 'Loxoscelismo cutáneo y cutáneo-visceral: diagnóstico y manejo' },
  { label: 'Rabia y mordeduras', topic: 'Mordedura de animal y profilaxis antirrábica humana' },
  { label: 'Malaria y zoonosis', topic: 'Malaria, leptospirosis y bartonelosis en zonas endémicas del Perú' },
  { label: 'Triaje y urgencias', topic: 'Triaje en emergencias por prioridades y manejo inicial del paciente crítico' },
  { label: 'Trauma y quemaduras', topic: 'Manejo inicial del politraumatizado y del paciente quemado en el primer nivel' },
  { label: 'Diabetes e hipertensión', topic: 'Diabetes mellitus tipo 2 e hipertensión arterial en el primer nivel de atención' },
  { label: 'Planificación familiar', topic: 'Planificación familiar: métodos anticonceptivos y criterios de elegibilidad' },
  { label: 'Ética y deontología', topic: 'Ética médica, Código de Ética del Colegio Médico y Ley General de Salud' },
  { label: 'Consentimiento informado', topic: 'Consentimiento informado, derechos del paciente y excepciones en emergencia' },
  { label: 'Interculturalidad', topic: 'Interculturalidad en salud, medicina tradicional y parto con adecuación intercultural' },
  { label: 'Investigación y estadística', topic: 'Metodología de la investigación: diseños, muestreo, sesgos y medidas epidemiológicas' }
];

// Todas las sugerencias: primero las de más peso en el examen y luego el resto del temario
export const ALL_TOPIC_SUGGESTIONS = [...TREND_TOPIC_SUGGESTIONS, ...TEMARIO_TOPICS];

// Varias propuestas distintas al azar, mezclando normas en tendencia y el resto del temario
export function pickTopicProposals(count = 3) {
  const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);
  const fromTrend = shuffle(TREND_TOPIC_SUGGESTIONS).slice(0, Math.ceil(count / 2));
  const fromTemario = shuffle(TEMARIO_TOPICS).slice(0, count - fromTrend.length);
  return shuffle([...fromTrend, ...fromTemario]);
}

function pickWeighted(list) {
  const total = list.reduce((acc, t) => acc + t.weight, 0);
  let roll = Math.random() * total;
  for (const item of list) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return list[list.length - 1];
}

// Tema elegido al azar según el peso en el examen reciente (opcionalmente, solo de un área)
export function pickTrendingTopic(category = 'all') {
  const pool = category && category !== 'all'
    ? NORM_TOPICS.filter((t) => t.category === category)
    : NORM_TOPICS;
  return pool.length > 0 ? pickWeighted(pool) : null;
}

// Norma que corresponde a lo que escribió el usuario en "Tema" (o null)
export function findNormTopic(text) {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const matches = NORM_TOPICS.filter((t) => t.match.test(clean));
  if (matches.length === 0) return null;
  const specific = matches.filter((t) => t.specific && t.specific.test(clean));
  if (specific.length > 0) return specific[0];
  return pickWeighted(matches);
}

const RECENT_YEARS = ['2026-II', '2026-I'];

function compact(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

// Preguntas oficiales del tema (con su clave), priorizando los dos últimos procesos
function pickOfficialExamples(topicDef, count = 2) {
  const include = topicDef.examplesMatch || topicDef.match;
  const pool = QUESTIONS_DATA.filter((q) => (q.career || 'medicina') === 'medicina'
    && include.test(q.question)
    && !(topicDef.examplesRequire && !topicDef.examplesRequire.test(q.question))
    && !(topicDef.examplesExclude && topicDef.examplesExclude.test(q.question)));
  const recent = pool.filter((q) => RECENT_YEARS.includes(q.year));
  const source = recent.length >= count ? recent : pool;
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Contexto normativo para el prompt: datos verificados + ejemplos oficiales del tema
export function buildNormContext(topicDef) {
  if (!topicDef) return '';
  const lines = [`NORMA DE REFERENCIA: ${topicDef.norma}.`];
  const evidencedSourceIds = topicDef.id === 'inmunizaciones'
    ? topicDef.sourceIds?.filter((id) => id === 'nts242')
    : topicDef.sourceIds;
  const references = REFERENCE_SOURCES.filter((source) => evidencedSourceIds?.includes(source.id));
  if (references.length) {
    lines.push('CITAS AUTORIZADAS (reproduce estas referencias tal como están; no inventes artículos, numerales, páginas ni otras normas):');
    references.forEach((source) => {
      lines.push(`- ${source.citation}${source.sectionLabel ? `; apartados revisados: ${source.sectionLabel}` : ''}`);
    });
  }
  if (topicDef.id === 'inmunizaciones') {
    lines.push('COBERTURA DOCUMENTAL: la RM N.° 561-2026-MINSA dejó sin efecto la NTS 196 y sus modificatorias. El índice local tiene extractos citables de la NTS 242 sobre cadena de frío, pero aún no contiene el texto de la NTS 246 vigente. No presentes preguntas de edades, dosis, intervalos ni calendario actual basadas en la NTS 196 o en memoria del modelo.');
  }
  lines.push('LÍMITE DE RESPALDO: no afirmes que una norma dice algo que no esté en los datos verificados o en los ejemplos oficiales. Si falta un dato, no inventes la cita ni el detalle normativo.');
  if (topicDef.trend) lines.push(`TENDENCIA DEL EXAMEN: ${topicDef.trend}`);

  if (topicDef.datos.length > 0) {
    lines.push('DATOS VERIFICADOS (úsalos como base; ninguna cifra de la pregunta puede contradecirlos):');
    topicDef.datos.forEach((d) => lines.push(`- ${d}`));
  }

  const examples = pickOfficialExamples(topicDef);
  if (examples.length > 0) {
    lines.push(topicDef.id === 'inmunizaciones'
      ? 'PREGUNTAS OFICIALES HISTÓRICAS (solo guía de formato; pueden basarse en la NTS 196 derogada. No uses sus claves como dato vigente ni copies o parafrasees los enunciados):'
      : 'PREGUNTAS OFICIALES DEL TEMA CON SU CLAVE MINSA (guía de estilo y de datos; NO las copies ni las parafrasees):');
    examples.forEach((q) => {
      lines.push(`- SERUMS ${q.year}: ${compact(q.question, 420)} Clave: ${q.correctAnswer}) ${compact(q.options?.[q.correctAnswer], 160)}`);
    });
  }

  if (topicDef.normative) {
    lines.push('FORMATO: la pregunta puede ser normativa o de gestión (escenario, indicador, actividad, plazo o responsable) con un enunciado breve, como en el examen oficial reciente; no hace falta un caso clínico completo.');
  }
  return lines.join('\n');
}
