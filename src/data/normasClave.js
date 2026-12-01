// Normas clave del examen SERUMS de Medicina para el Generador IA.
//
// Sale del análisis de los 5 exámenes oficiales del banco (2024-II a 2026-II, 500 preguntas):
// qué temas vienen y con qué peso en los dos últimos procesos (2026-I y 2026-II).
//
// Regla: aquí solo van datos verificados, tomados del texto legible de la norma o de las
// claves oficiales del MINSA/INS. Las fuentes locales indexadas en public/normas/minsa_sources.txt
// se recuperan de manera estricta según `sourceIds` para no mezclar enfermedades ni normas.
import { QUESTIONS_DATA } from './questionsData';
import { TREND_TOPIC_SUGGESTIONS } from './trendTopicSuggestions';
import { REFERENCE_SOURCES } from './referenceSources';

export const NORM_TOPICS = [
  {
    id: 'dengue_vectorial',
    label: 'Dengue: escenarios y control vectorial',
    topic: 'Dengue: escenarios epidemiológicos, índice aédico y control vectorial del Aedes aegypti',
    norma: 'NTS N.° 198-MINSA/DIGESA-2023 (RM N.° 228-2023-MINSA), vigilancia entomológica y control de Aedes aegypti',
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
    norma: 'NTS N.° 211-MINSA/DGIESP-2024 (RM N.° 175-2024-MINSA), atención integral del paciente con dengue',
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
    norma: 'NTS N.° 246-MINSA/DGIESP-2026 (RM N.° 561-2026-MINSA), Esquema Nacional de Inmunizaciones; NTS N.° 242-MINSA/DGIESP-2026 (RM N.° 074-2026-MINSA) para cadena de frío',
    sourceIds: ['nts246', 'nts246_p2', 'nts242'],
    category: 'pediatria',
    // El tema que más creció: 2, 2, 4, 6 y 9 preguntas de 2024-II a 2026-II
    weight: 9,
    normative: true,
    match: /vacun|inmuniz|esavi|cadena de fr[ií]o|\bBCG\b|pentavalente|hexavalente|antipolio|\bIPV\b|\bAPO\b|\bSPR\b|neumococ|rotavirus|\bVPH\b|\bVRS\b|nirsevimab|\bTdap\b|varicela|sarampi[oó]n/i,
    specific: /vacun|inmuniz|esavi|cadena de fr[ií]o|\bBCG\b|pentavalente|hexavalente|\bIPV\b|\bAPO\b|\bSPR\b|neumococ|rotavirus|\bVPH\b|\bVRS\b|nirsevimab|\bTdap\b|\bNTS\s*24[26]\b/i,
    trend: 'Es el tema que más creció: 2 preguntas en 2024-II, 6 en 2026-I y 9 en 2026-II.',
    datos: [
      'La NTS N.° 246-MINSA/DGIESP-2026 (RM N.° 561-2026-MINSA) reemplaza a la NTS 196 y a las RM 099-2023, 218-2024, 474-2025, 709-2025 y 403-2026.',
      'Recién nacido (peso ≥ 1,500 g): BCG dosis única (0,05 mL ID brazo derecho en <1 año; 0,1 mL en ≥1 año) + Hepatitis B pediátrica (ideal <12 h, máx. 24 h; excepcional parto domiciliario hasta 7 días) + anticuerpo monoclonal contra VRS (nirsevimab) en RN o de 1 a 6 meses si no lo recibió al nacer.',
      '2, 4 y 6 meses: Pentavalente (DPT-HvB-Hib) + IPV (o Hexavalente DPT-HvB-Hib-IPV cuando se agoten stocks de penta e IPV); 2 y 4 meses: Rotavirus y Neumococo (3ra dosis de Neumococo a los 12 meses); Influenza pediátrica a los 6 y 7 meses.',
      '12 meses: SPR 1ra dosis, Varicela 1ra dosis (2da dosis a los 2 años según incorporación progresiva), Neumococo 3ra dosis e Influenza pediátrica. Intervalo mínimo entre vacunas vivas atenuadas (ej. SPR y varicela) si no se aplican el mismo día: 1 mes (4 semanas).',
      '15 meses: Antiamarílica (AMA) dosis única y Hepatitis A dosis única. 18 meses: 1er refuerzo DPT + IPV (o Hexavalente), SPR 2da dosis e Influenza. 4 años: 2do refuerzo DPT + 2do refuerzo APO.',
      'Gestante: Tdap 1 dosis entre semanas 20 y 36 en cada embarazo; vacuna recombinante contra VRS 1 dosis entre semanas 32 y 36 en cada embarazo; Influenza adulta anual en cualquier edad gestacional; HvB y dT si esquema incompleto.',
      'VPH: dosis única a los 11 años (y rescate hasta 18 años según esquema primario); adultos mayores ≥ 60 años: Influenza anual + Neumococo dosis única.',
      'Cadena de frío (NTS 242-2026): rango térmico estricto +2 °C a +8 °C. Ante sospecha de anafilaxia posvacunal (ESAVI severo): adrenalina 0,01 mg/kg IM en cara anterolateral del muslo. Bloqueo vacunal en sarampión: radio de 25 manzanas.'
    ]
  },
  {
    id: 'salud_materna',
    label: 'Emergencias obstétricas',
    topic: 'Salud materna: control prenatal, preeclampsia, hemorragia posparto y emergencias obstétricas',
    norma: 'NTS N.° 105-MINSA/DGSP-V.01 (RM N.° 827-2013-MINSA y modificatoria RM N.° 686-2023-MINSA), Atención Integral de Salud Materna',
    sourceIds: ['nts105', 'nts105_rm686'],
    category: 'gineco_obstetricia',
    weight: 8,
    normative: false,
    match: /gestante|embaraz|preeclampsia|eclampsia|hemorragia pos ?parto|prenatal|puerper|sulfato de magnesio|parto|c[oó]digo rojo|aborto|hipertensi[oó]n gestacional|diabetes gestacional/i,
    specific: /preeclampsia|eclampsia|hemorragia pos ?parto|sulfato de magnesio|c[oó]digo rojo|hipertensi[oó]n gestacional|diabetes gestacional|prenatal|puerper|aborto|parto|(?:hipertens|diabet).*(?:gestante|embaraz)|(?:gestante|embaraz).*(?:hipertens|diabet)/i,
    trend: '12 preguntas en 2025-II, 16 en 2026-I y 6 en 2026-II.',
    datos: [
      'Atención prenatal reenfocada (NTS 105 y RM 686-2023): mínimo 6 controles prenatales; ecografía obstétrica basal antes de las 14 semanas, tamizaje de riesgo de preeclampsia hasta las 20 semanas, ecografía morfológica entre las 20 y 24 semanas y pruebas de bienestar fetal en el tercer trimestre.',
      'Preeclampsia con criterios de severidad (esquema Zuspan): sulfato de magnesio 4 g EV en bolo (20 min) seguido de infusión de 1 a 2 g/hora; monitorizar reflejo rotuliano, FR ≥ 16/min y diuresis ≥ 30 mL/h. Antídoto ante toxicidad: gluconato de calcio al 10 % 1 g EV.',
      'Hemorragia posparto (Código Rojo, 4T: Tono 70 %, Trauma 20 %, Tejido 10 %, Trombina 1 %): masaje uterino bimanual, oxitocina y ácido tranexámico 1 g EV dentro de las primeras 3 horas.'
    ]
  },
  {
    id: 'tuberculosis',
    label: 'Tuberculosis (NTS 221)',
    topic: 'Tuberculosis: detección, diagnóstico y tratamiento según la NTS 221-2024',
    norma: 'NTS N.° 221-MINSA/DGIESP-2024 (RM N.° 894-2024-MINSA), prevención y control de la tuberculosis',
    sourceIds: ['nts221'],
    category: 'medicina_interna',
    weight: 5,
    normative: false,
    match: /tuberculos|\bTBC\b|\bTB\b|baciloscop|genexpert|xpert|isoniac|rifampic|sintom[aá]tico respiratorio|\b3HP\b|\bHREZ\b/i,
    trend: 'Subió de 1 pregunta en 2024-II a 3 o 4 por proceso desde 2025-II.',
    datos: [
      'Sintomático respiratorio (SR): persona que presenta tos y flema por 15 días o más.',
      'Diagnóstico bacteriológico rápido: pruebas moleculares rápidas (GeneXpert / PDRm) para detectar complejo M. tuberculosis y resistencia a rifampicina/isoniacida, además de baciloscopía y cultivo.',
      'Esquema para tuberculosis sensible (TB-DS, administración diaria de lunes a sábado con DFC): Primera fase 2 meses (HREZ) diario (50 dosis) + Segunda fase 4 meses (HR) diario (100 dosis). Nota: la NTS 221-2024 indica segunda fase diaria 4(HR), no bisemanal ni trisemanal.',
      'Excepciones del esquema TB-DS: en TB miliar, del SNC u osteoarticular, la segunda fase se amplía a 10 meses (HR) diario (250 dosis), añadiendo prednisona 1 a 1,5 mg/kg/día por 2 a 4 semanas en TB del SNC, pericarditis TB y TB miliar; en niños de 3 meses a 16 años (>3 kg) con TB no grave, la segunda fase dura 2 meses (HR) diario (50 dosis).',
      'Terapia Preventiva de la Tuberculosis (TPT, lunes a domingo): mayores de 2 años primera elección 3HP (isoniacida + rifapentina semanal por 3 meses, 12 dosis); menores o iguales de 2 años primera elección 3HR diaria por 3 meses; si no hay HP/HR usar 6H diaria; contactos de TB-Hr reciben rifampicina diaria 4 meses y contactos de TB-RR/MDR reciben levofloxacino diario 6 meses.'
    ]
  },
  {
    id: 'anemia',
    label: 'Anemia (NTS 213)',
    topic: 'Anemia: suplementación preventiva y tratamiento con hierro según la NTS 213-2024',
    norma: 'NTS N.° 213-MINSA/DGIESP-2024 (RM N.° 251-2024-MINSA y modificatoria RM N.° 429-2024-MINSA), prevención y control de la anemia por deficiencia de hierro',
    sourceIds: ['nts213', 'nts213_rm429'],
    category: 'pediatria',
    weight: 5,
    normative: false,
    match: /anemia|hierro|ferroso|polimaltos|micronutriente|hemoglobina|\bHb\b/i,
    trend: 'Constante: 5 preguntas en 2026-I y 4 en 2026-II.',
    datos: [
      'Ajuste de Hb por altitud desde 500 msnm (RM 429-2024, Tabla 1): 500–999 m: 0,4; 1000–1499 m: 0,8; 1500–1999 m: 1,1; 2000–2499 m: 1,4; 2500–2999 m: 1,8; 3000–3499 m: 2,1; 3500–3999 m: 2,5; 4000–4499 m: 2,9; 4500–4999 m: 3,3; 5000–5500 m: 4,0 g/dL.',
      'Adherencia adecuada al suplemento de hierro (RM 429-2024): consumo ≥ 75 % de la dosis indicada en el mes; si es < 75 % o hay efectos adversos con sulfato ferroso, cambiar a complejo polimaltosado férrico.',
      'Puntos de corte sin anemia (hasta 500 msnm, RM 429-2024 Tabla 13): niños 6–23 meses ≥ 10,5 g/dL; 24–59 meses ≥ 11,0 g/dL; 5–11 años ≥ 11,5 g/dL; adolescentes ≥ 12 años y mujeres no gestantes ≥ 12,0 g/dL; varones ≥ 15 años ≥ 13,0 g/dL; gestante 1er y 3er trimestre ≥ 11,0 g/dL y 2do trimestre ≥ 10,5 g/dL.',
      'Suplementación preventiva en < 6 meses (RM 429-2024 Tabla 5): prematuro/bajo peso al nacer desde los 30 días y nacido a término desde los 4 meses, ambos con 2 mg/kg/día de hierro hasta los 6 meses cumplidos.',
      '6 a 11 meses sin anemia (Hb ≥ 10,5 g/dL): 2 mg/kg/día de hierro o 1 sobre de micronutrientes, diario por 6 meses continuos. 12 a 23 meses: Hb a los 12 meses; sin anemia, descanso de 3 meses, nueva Hb y, si sigue ≥ 10,5 g/dL, suplementación 6 meses.',
      '24 a 59 meses sin anemia (Hb ≥ 11,0 g/dL, RM 429-2024 Tabla 8): 30 mg/día de hierro elemental en jarabe o 2 sobres de micronutrientes en polvo diarios; de 24 a 35 meses durante 6 meses continuos y de 36 a 59 meses durante 3 meses continuos en el año.',
      '5 a 11 años sin anemia (Hb ≥ 11,5 g/dL): 60 mg de hierro elemental diario por 3 meses al año. Adolescente mujer y MEF sin anemia (Hb ≥ 12,0 g/dL): 60 mg de hierro elemental + 400 µg de ácido fólico, 2 veces por semana por 3 meses al año.',
      'Gestante sin anemia: desde semana 14, 60 mg de hierro elemental + 400 µg de ácido fólico hasta 30 días posparto; si inicia APN después de las 32 semanas, 120 mg + 800 µg.',
      'Tratamiento de anemia ferropénica (6 meses continuos; control al mes esperando incremento ≥ 1 g/dL): < 6 meses a término 3 mg/kg/día (máx. 40 mg/d); 6–35 meses 3 mg/kg/día (máx. 70 mg/d); 36–59 meses 3 mg/kg/día (máx. 90 mg/d); 5–11 años 3 mg/kg/día (máx. 120 mg/d); adolescentes/MEF/gestantes 120 mg Fe + 800 µg ácido fólico diarios (gestante pasa a 60 mg + 400 µg desde el 5to mes si Hb ≥ 11 g/dL).',
      'Sulfato ferroso gotas: 1 gota = 1,25 mg Fe elemental (jarabe 1 mL = 3 mg); complejo polimaltosado férrico gotas: 1 gota = 2,5 mg Fe elemental (jarabe 1 mL = 10 mg).'
    ]
  },
  {
    id: 'hta_dm2',
    label: 'HTA y Diabetes Mellitus tipo 2',
    topic: 'Hipertensión arterial y diabetes mellitus tipo 2 comórbidas en adultos en el primer nivel de atención',
    norma: 'Guía Técnica N.° 006-INS/CETS-2026 (RP N.° 093-2026-INS/PE); Vías de Abordaje HEARTS HTA v1.1 y DM2 v1.2 (RD N.° 000025-2024-DGIESP); GPC DM2 (RM N.° 719-2015-MINSA)',
    sourceIds: ['gt006_hta', 'hearts_hta', 'hearts_dm2', 'gpc_dm2_2015'],
    category: 'medicina_interna',
    weight: 4,
    normative: false,
    requireAll: [
      /hipertens|antihipertens|\bHTA\b|losart[aá]n|enalapril|amlodipino|hidroclorotiazida|presi[oó]n arterial/i,
      /diabet|\bDM-?2\b|metformina|gliclazida|glibenclamida|glimepirida|glucemia|glicemia|hba1c/i
    ],
    match: /(?:hipertens|antihipertens|\bHTA\b|presi[oó]n arterial).*(?:diabet|\bDM-?2\b|metformina|gliclazida|hba1c|glucemia)|(?:diabet|\bDM-?2\b|metformina|gliclazida|hba1c|glucemia).*(?:hipertens|antihipertens|\bHTA\b|presi[oó]n arterial)/i,
    specific: /(?:hipertens|antihipertens|\bHTA\b).*(?:diabet|\bDM-?2\b)|(?:diabet|\bDM-?2\b).*(?:hipertens|antihipertens|\bHTA\b)/i,
    exclude: /gestante|embaraz|preeclampsia|eclampsia|gestacional/i,
    examplesMatch: /(?:hipertens|losart[aá]n).*(?:diabet|metformina)|(?:diabet|metformina).*(?:hipertens|losart[aá]n)/i,
    trend: 'Paciente adulto con riesgo cardiovascular alto: requiere integrar metas y fármacos de HTA y DM2 sin contradecir la medicación descrita en el caso.',
    datos: [
      'Umbral y meta de PA en HTA + DM2 (GT N.° 006-INS/CETS-2026 y Vía HEARTS HTA): DM2 es comorbilidad de alto riesgo; se define HTA e inicio de terapia antihipertensiva desde PAS ≥ 130 mmHg y/o PAD ≥ 80 mmHg, con meta de PAS < 130 mmHg y PAD < 80 mmHg.',
      'Selección antihipertensiva en adultos con HTA + DM2 (GT N.° 006-INS/CETS-2026): si tiene indicación de monoterapia, sugerir IECA (y si hay eventos adversos no tolerables, ARA II). Si tiene indicación de terapia combinada a dosis bajas, sugerir IECA/ARA II + BCC o IECA/ARA II + diurético tiazídico.',
      'Protocolo HEARTS HTA (adultos no gestantes; reevaluar cada 1 mes): Paso 1 Losartán 50 mg/d + Amlodipino 5 mg/d (alt. Enalapril 10 mg c/12 h + Amlodipino 5 mg/d); Paso 2 Losartán 100 mg/d + Amlodipino 10 mg/d (alt. Enalapril 20 mg c/12 h + Amlodipino 10 mg/d); Paso 3 agregar Hidroclorotiazida 25 mg/d; fuera de meta tras Paso 3 -> derivar a Medicina Interna o Cardiología.',
      'Riesgo cardiovascular en DM2 + HTA (Vías HEARTS): en DM2 ≥ 40 años sin ECV establecida iniciar atorvastatina 20 mg/día; si hay ECV establecida (enfermedad coronaria, cerebrovascular o arterial periférica), ácido acetilsalicílico 100 mg/día (salvo alergia a AINEs) + atorvastatina 40 mg/día.',
      'Control glucémico (Vía HEARTS DM2 v1.2): meta general HbA1c < 7 % (< 8 % en adultos mayores, hipoglucemia grave, comorbilidades graves o esperanza de vida limitada; 6,5 % en jóvenes). Escalamiento cada 3 meses: metformina 500 mg 1v/d -> 500 mg 2v/d -> 850 mg 2v/d -> 850 mg 3v/d -> gliclazida 30 mg -> 60 mg 1v/d (glibenclamida solo en < 60 años sin riesgo elevado de hipoglucemia ni operadores de maquinaria pesada). Ante HbA1c ≥ 9 %, síntomas hiperglucémicos o glucosa > 325 mg/dL, valorar inicio de insulina.',
      'Criterios de referencia en DM2 + HTA (HEARTS): ausencia de médico capacitado en insulinoterapia, síntomas catabólicos o glucosa al azar > 325 mg/dL, ERC con TFGe < 45 mL/min/1,73 m² o albuminuria ≥ 300 mg/g, ECV establecida, úlcera/deformidad del pie, retinopatía establecida, hipoglucemias severas/repetidas, CAD/coma o HTA fuera de meta tras Paso 3.',
      'Regla de coherencia clínica del caso: no propongas aumentar o ajustar un fármaco (como metformina) si el enunciado no indica que el paciente lo toma, ni conviertas una derivación indicada por la norma en distractor sin datos que la justifiquen.'
    ]
  },
  {
    id: 'hta',
    label: 'Hipertensión arterial (GT 006 / HEARTS)',
    topic: 'Hipertensión arterial y riesgo cardiovascular en adultos en el primer nivel de atención',
    norma: 'Guía Técnica N.° 006-INS/CETS-2026 (RP N.° 093-2026-INS/PE); Vía de Abordaje HEARTS HTA v1.1 (RD N.° 000025-2024-DGIESP)',
    sourceIds: ['gt006_hta', 'hearts_hta'],
    category: 'medicina_interna',
    weight: 4,
    normative: false,
    match: /hipertens|antihipertens|\bHTA\b|losart[aá]n|enalapril|amlodipino|hidroclorotiazida|riesgo cardiovascular|presi[oó]n arterial/i,
    specific: /hipertens|antihipertens|\bHTA\b|losart[aá]n|enalapril|amlodipino|hidroclorotiazida|riesgo cardiovascular/i,
    exclude: /gestante|embaraz|preeclampsia|eclampsia|gestacional|diabet|\bDM-?2\b|metformina|gliclazida|hba1c/i,
    examplesMatch: /hipertens|losart[aá]n|enalapril/i,
    examplesExclude: /gestante|preeclampsia|eclampsia|insuficiencia cardiaca|vida sedentaria y con malos h[aá]bitos|m[eé]todos anticonceptivos|alta incidencia/i,
    trend: 'En 2026 el INS publicó la Guía Técnica N.° 006-INS/CETS-2026 junto con la Vía de Abordaje HEARTS en el primer nivel.',
    datos: [
      'Población cubierta (GT N.° 006-INS/CETS-2026): adultos ≥ 18 años (incluye DM2, ERC y antecedente de ECV). No cubre menores de 18 años, hipertensión secundaria, hipertensión gestacional ni hipertensos con insuficiencia cardiaca. La Vía HEARTS HTA no aplica en gestantes ni mujeres en edad fértil.',
      'Diagnóstico e inicio farmacológico (GT 006-2026 y HEARTS): sin comorbilidades de alto riesgo, PAS ≥ 140 y/o PAD ≥ 90 mmHg en al menos 2 visitas en días distintos (o MAPA); con alto riesgo (DM2, ERC, ECV establecida o riesgo cardiovascular HEARTS ≥ 10 %), desde PAS ≥ 130 y/o PAD ≥ 80 mmHg.',
      'Medidas no farmacológicas (GT 006-2026): actividad física ≥ 150 min/semana (moderada ≥ 30 min 5–7 días/sem) y reducción de sal a < 5 g/día (< 2 g sodio/día), además de evitar alcohol/tabaco y mantener peso saludable.',
      'Elección antihipertensiva (GT 006-2026): terapia combinada a dosis bajas de inicio con IECA/ARA II + BCC o IECA/ARA II + diurético tiazídico (en ECV coronaria considerar IECA/ARA II + BB; en ACV previo IECA/ARA II + tiazida o BCC). En monoterapia sin comorbilidades: IECA, ARA II, BCC o tiazida; en ERC estadios I–III con albuminuria A1–A3: IECA o ARA II.',
      'Protocolo HEARTS HTA (reevaluar al mes): Paso 1 Losartán 50 mg/d + Amlodipino 5 mg/d (alt. Enalapril 10 mg c/12 h + Amlodipino 5 mg/d); Paso 2 Losartán 100 mg/d + Amlodipino 10 mg/d (alt. Enalapril 20 mg c/12 h + Amlodipino 10 mg/d); Paso 3 agregar Hidroclorotiazida 25 mg/d; fuera de meta tras Paso 3 -> derivar a Medicina Interna o Cardiología.',
      'Metas e intervalo (GT 006-2026): < 130/80 mmHg en adultos sin comorbilidades < 65 años y en alto riesgo (DM2, ERC, ECV); < 140/90 mmHg en ≥ 65 años sin comorbilidades; 140–150 mmHg individualizado en ≥ 80 años. Reevaluar ≤ 30 días al iniciar/cambiar tratamiento y cada 3 meses en meta.',
      'Riesgo cardiovascular (HEARTS): en alto riesgo SIN ECV establecida usar atorvastatina 20 mg/d; CON ECV establecida (coronaria, cerebrovascular o arterial periférica) usar AAS 100 mg/d (salvo alergia a AINEs) + atorvastatina 40 mg/d. Vacunación: influenza anual, neumococo ≥ 60 años dosis única.'
    ]
  },
  {
    id: 'dm2',
    label: 'Diabetes mellitus tipo 2 (HEARTS / RM 719)',
    topic: 'Diabetes mellitus tipo 2: diagnóstico, metas, manejo escalonado y referencia en el primer nivel',
    norma: 'Vía de Abordaje HEARTS DM2 v1.2 (RD N.° 000025-2024-DGIESP); GPC DM2 Primer Nivel (RM N.° 719-2015-MINSA)',
    sourceIds: ['hearts_dm2', 'gpc_dm2_2015'],
    category: 'medicina_interna',
    weight: 4,
    normative: false,
    match: /diabet|\bDM-?2\b|metformina|gliclazida|glibenclamida|glimepirida|glucemia|glicemia|hba1c|cetoacidosis|hiperosmolar|hipoglucemia|pie diab[eé]tico|findrisk|tolerancia oral a la glucosa/i,
    specific: /diabet|\bDM-?2\b|metformina|gliclazida|glibenclamida|hba1c|cetoacidosis|hiperosmolar|hipoglucemia|findrisk/i,
    exclude: /gestante|embaraz|gestacional|hipertens|antihipertens|\bHTA\b|losart[aá]n|enalapril/i,
    examplesMatch: /diabet|metformina|glibenclamida|glimepirida|glicemia/i,
    examplesExclude: /gestante|embaraz|historia natural|incidente|alta incidencia|telesalud|paquete b[aá]sico/i,
    trend: 'Preguntas frecuentes: prediabetes (glucemia en ayunas 100–125 mg/dL en HEARTS), PTOG, metas de HbA1c (< 7 %), escalamiento con metformina/gliclazida y referencia.',
    datos: [
      'Población cubierta y vigencia: adultos ≥ 18 años en el primer nivel; la Vía HEARTS DM2 v1.2 (RD 000025-2024-DGIESP) no aplica a gestantes, hospitalizados ni emergencias y actualiza el esquema terapéutico de la RM 719-2015-MINSA (aún sin derogación formal; nueva GPC INS en elaboración según RD 004-2025-INS/CETS).',
      'Diagnóstico y tamizaje (HEARTS DM2 y RM 719-2015): tamizar en todo adulto ≥ 40 años, < 40 años con riesgo (FINDRISK o ≥ 1 factor de riesgo) o síntomas. Diagnóstico: glucemia en ayunas ≥ 126 mg/dL confirmada en ≤ 72 horas, glucemia aleatoria > 200 mg/dL con síntomas clásicos, o PTOG (75 g) ≥ 200 mg/dL a las 2 h. En nuevos casos medir HbA1c en ≤ 30 días. Glucemia en ayunas 100–125 mg/dL (HEARTS) requiere estilos de vida y recontrol ≤ 1 año.',
      'Metas (HEARTS DM2 v1.2): HbA1c < 7 % (< 8 % en adultos mayores, hipoglucemia grave, comorbilidades graves o esperanza de vida limitada; 6,5 % en jóvenes). Glucemia ayunas 70–130 mg/dL (RM 719-2015).',
      'Escalonamiento terapéutico (HEARTS DM2 v1.2, ajuste al 1er mes y cada 3 meses según HbA1c): Paso 1 metformina 500 mg 1v/d -> Paso 2 500 mg 2v/d -> Paso 3 850 mg 2v/d -> Paso 4 850 mg 3v/d -> Paso 5 agregar gliclazida 30 mg 1v/d -> Paso 6 gliclazida 60 mg 1v/d (glibenclamida 5 mg solo en < 60 años sin riesgo elevado de hipoglucemia ni operadores de maquinaria pesada). Ante HbA1c > 8,5 % asintomático, escalar precozmente al paso 5; ante HbA1c ≥ 9 %, síntomas hiperglucémicos, glucosa al azar > 325 mg/dL o no control en paso 6, valorar inicio de insulina.',
      'Comorbilidades y complicaciones: DM2 ≥ 40 años recibe atorvastatina 20 mg/día; con ECV establecida recibe AAS 100 mg/día + atorvastatina 40 mg/día. Contraindicación de metformina (RM 719-2015): TFGe < 30 mL/min/1,73 m², creatinina ≥ 1,4 mg/dL (mujer) o ≥ 1,5 mg/dL (varón), insuficiencia hepática/respiratoria o alcoholismo.',
      'Urgencias y referencia: hipoglucemia (< 70 mg/dL) consciente -> 15–20 g de carbohidrato simple VO y control capilar; inconsciente -> 25 g dextrosa EV (4 ampollas dextrosa 33 %) y referencia. Crisis hiperglucémica -> suspender ADO, hidratar con NaCl 0,9 % 500–1000 mL en 1 h y referir. Referencia HEARTS: sin médico capacitado en insulina, glucosa > 325 mg/dL o síntomas catabólicos, TFGe < 45 o albuminuria ≥ 300 mg/g, ECV, úlcera/deformidad del pie, retinopatía, hipoglucemias severas o CAD/coma.'
    ]
  },
  {
    id: 'vih_its',
    label: 'VIH, sífilis e ITS',
    topic: 'VIH, sífilis e infecciones de transmisión sexual: tamizaje, profilaxis y tratamiento',
    norma: 'Normas técnicas del MINSA de VIH e ITS vigentes',
    sourceIds: [],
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
    sourceIds: [],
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
  { label: 'Hipertensión arterial', topic: 'Hipertensión arterial y riesgo cardiovascular en adultos en el primer nivel de atención' },
  { label: 'Diabetes mellitus tipo 2', topic: 'Diabetes mellitus tipo 2: diagnóstico, metas, manejo escalonado y complicaciones en adultos' },
  { label: 'HTA y diabetes mellitus tipo 2', topic: 'Hipertensión arterial y diabetes mellitus tipo 2 comórbidas en adultos en el primer nivel' },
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
  const matches = NORM_TOPICS.filter((t) => {
    if (t.exclude && t.exclude.test(clean)) return false;
    if (t.requireAll && !t.requireAll.every((re) => re.test(clean))) return false;
    return t.match.test(clean);
  });
  if (matches.length === 0) return null;
  const composite = matches.find((t) => t.requireAll);
  if (composite) return composite;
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

// Contexto normativo para el prompt: datos verificados + ejemplos oficiales del tema (solo Medicina)
export function buildNormContext(topicDef, { includeExamples = true } = {}) {
  if (!topicDef) return '';
  const lines = [`NORMA DE REFERENCIA: ${topicDef.norma}.`];
  const references = REFERENCE_SOURCES.filter((source) => topicDef.sourceIds?.includes(source.id));
  if (references.length) {
    lines.push('CITAS AUTORIZADAS (usa solo las que correspondan a los extractos recuperados; no inventes artículos, numerales, páginas ni otras normas):');
    references.forEach((source) => {
      lines.push(`- ${source.citation}${source.sectionLabel ? `; alcance: ${source.sectionLabel}` : ''}`);
    });
  }
  if (topicDef.id === 'inmunizaciones') {
    lines.push('VIGENCIA: la RM N.° 561-2026-MINSA aprobó la NTS N.° 246-MINSA/DGIESP-2026 y dejó sin efecto la NTS 196. Para edades, dosis e intervalos vigentes usa únicamente los extractos de la NTS 246 y los datos verificados.');
  }
  lines.push('LÍMITE DE RESPALDO: no afirmes que una norma dice algo que no esté en los datos verificados o en los extractos PDF recuperados. Si falta un dato, no inventes la cita ni el detalle normativo.');
  if (topicDef.trend && includeExamples) lines.push(`TENDENCIA DEL EXAMEN: ${topicDef.trend}`);

  if (topicDef.datos.length > 0) {
    lines.push('DATOS VERIFICADOS (úsalos como base; ninguna cifra de la pregunta puede contradecirlos):');
    topicDef.datos.forEach((d) => lines.push(`- ${d}`));
  }

  const examples = includeExamples ? pickOfficialExamples(topicDef) : [];
  if (examples.length > 0) {
    const isUpdatedNorm = ['inmunizaciones', 'tuberculosis', 'hta', 'dm2', 'hta_dm2'].includes(topicDef.id);
    lines.push(isUpdatedNorm
      ? 'PREGUNTAS OFICIALES DEL TEMA (guía de formato y estilo; si alguna clave histórica difiere de la norma vigente 2024–2026, prevalece siempre la norma vigente y los extractos recuperados; NO copies los enunciados):'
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
