// Registro de fuentes primarias comprobadas en el portal oficial del MINSA y del INS.
// "url" abre el PDF oficial en el CDN de gob.pe y "pageUrl" apunta a la ficha institucional oficial.
// Las referencias sin una coincidencia exacta se muestran como pendientes de verificación.
export const REFERENCE_SOURCES = [
  {
    id: 'nts021',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?021|546-2011)\b/i,
    title: 'Categorías de establecimientos del sector salud',
    citation: 'NTS N.° 021-MINSA/DGSP-V.03 · RM N.° 546-2011-MINSA',
    sectionLabel: 'Numerales 5.3, 5.5 y 5.6',
    url: 'https://cdn.www.gob.pe/uploads/document/file/272294/243402_RM546-2011-MINSA.pdf20190110-18386-cimfnp.pdf?v=1547161089',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/243402-546-2011-'
  },
  {
    id: 'nts198',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?198|228-2023)\b/i,
    title: 'Vigilancia entomológica y control de Aedes aegypti',
    citation: 'NTS N.° 198-MINSA/DIGESA-2023 · RM N.° 228-2023-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/4203673/NTS%20N%C2%B0%20198-MINSA/DIGESA-2023.pdf?v=1677679701',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/3957960-228-2023-'
  },
  {
    id: 'nts242',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?242|074-2026)\b/i,
    title: 'Cadena de frío para vacunas y productos biológicos',
    citation: 'NTS N.° 242-MINSA/DGIESP-2026 · RM N.° 074-2026-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/9329670/7650972-resolucion-ministerial-n-074-2026-minsa-nts-n-242-minsa-dgiesp-2026.pdf?v=1769104582',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/7650972-074-2026-sg-minsa'
  },
  {
    id: 'nts211',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?211|175-2024)\b/i,
    title: 'Atención integral de pacientes con dengue',
    citation: 'NTS N.° 211-MINSA/DGIESP-2024 · RM N.° 175-2024-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/6007546/5323501-r-m-175-2024-minsa-y-nts-211-dgiesp.pdf?v=1709834791',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5323501-175-2024-minsa'
  },
  {
    id: 'nts196',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?196|884-2022|218-2024|474-2025|709-2025|403-2026)\b/i,
    title: 'Esquema Nacional de Vacunación (NTS 196, histórica)',
    citation: 'NTS N.° 196-MINSA/DGIESP-2022 · RM N.° 884-2022-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/3823311/Norma%20T%C3%A9cnica%20de%20Salud.pdf?v=1668009871',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/3642636',
    updates: [
      {
        label: 'Modificatoria RM N.° 218-2024-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/6124416/5412702-resolucion-ministerial-n-218-2024-minsa.pdf?v=1711686334',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5412702-218-2024-minsa'
      },
      {
        label: 'Modificatoria RM N.° 474-2025-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/8382658/6972510-resolucion-ministerial-n-474-2025-minsa.pdf?v=1752846435',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/6972510-474-2025-minsa'
      },
      {
        label: 'Modificatoria RM N.° 709-2025-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/8875614/7319008-resolucion-ministerial-n-709-2025-minsa.pdf?v=1761240319',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/7319008-709-2025-minsa'
      },
      {
        label: 'Modificatoria RM N.° 403-2026-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/9849998/8047451-resolucion-ministerial-n-403-2026-minsa.pdf?v=1776874868',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8047451-403-2026-minsa'
      },
      {
        label: 'Reemplazada por NTS N.° 246 · RM N.° 561-2026-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/10154198/8265031-nts-n-246-minsa-digiesp-2026-parte-1.pdf?v=1781371017',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa'
      }
    ]
  },
  {
    id: 'nts246',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?246(?!\s*\(Parte\s*2\))|561-2026)\b/i,
    title: 'Esquema Nacional de Inmunizaciones (Parte 1)',
    citation: 'NTS N.° 246-MINSA/DGIESP-2026 · RM N.° 561-2026-MINSA',
    sectionLabel: 'Vacunas por curso de vida, casos especiales y personal de salud (págs. PDF 1–97)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/10154198/8265031-nts-n-246-minsa-digiesp-2026-parte-1.pdf?v=1781371017',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa',
    updates: [
      {
        label: 'NTS N.° 246, parte 2 (anexos y ESAVI)',
        url: 'https://cdn.www.gob.pe/uploads/document/file/10154199/8265031-nts-n-246-minsa-digiesp-2026-parte-2.pdf?v=1781371017',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa'
      }
    ]
  },
  {
    id: 'nts246_p2',
    pattern: /\bNTS\s*(?:N\s*[.]?\s*[°º]?\s*)?246[^\n]*Parte\s*2\b/i,
    title: 'Esquema Nacional de Inmunizaciones (Parte 2: Anexos)',
    citation: 'NTS N.° 246-MINSA/DGIESP-2026 (Parte 2) · RM N.° 561-2026-MINSA',
    sectionLabel: 'Tasas ESAVI, dosis de rescate, jeringas y anexos (págs. PDF 1–43)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/10154199/8265031-nts-n-246-minsa-digiesp-2026-parte-2.pdf?v=1781371017',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa'
  },
  {
    id: 'nts105',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?105|827-2013)\b/i,
    title: 'Atención integral de salud materna',
    citation: 'NTS N.° 105-MINSA/DGSP-V.01 · RM N.° 827-2013-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/202170/198935_RM827_2013_MINSA.pdf20180926-32492-1iuyz6n.pdf?v=1594243717',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/198935-2013-minsa',
    updates: [
      {
        label: 'Modificatoria RM N.° 686-2023-MINSA (ecografía obstétrica)',
        url: 'https://cdn.www.gob.pe/uploads/document/file/4868908/Resoluci%C3%B3n%20Ministerial%20N%C2%B0%20686-2023-MINSA.pdf?v=1689779032',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/4440627-686-2023-minsa'
      }
    ]
  },
  {
    id: 'nts105_rm686',
    pattern: /\b686-2023(?:-MINSA)?\b/i,
    title: 'Modificatoria de la NTS 105 (atención prenatal y ecografía obstétrica)',
    citation: 'RM N.° 686-2023-MINSA · Modificatoria NTS N.° 105',
    sectionLabel: 'Numeral 6.1.2 (exámenes auxiliares basales)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/4868908/Resoluci%C3%B3n%20Ministerial%20N%C2%B0%20686-2023-MINSA.pdf?v=1689779032',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/4440627-686-2023-minsa'
  },
  {
    id: 'nts221',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?221|894-2024)\b/i,
    title: 'Prevención y control de la tuberculosis',
    citation: 'NTS N.° 221-MINSA/DGIESP-2024 · RM N.° 894-2024-MINSA',
    sectionLabel: 'Sintomático respiratorio, TPT (3HP/3HR) y esquemas TB-DS / TB-DR',
    url: 'https://cdn.www.gob.pe/uploads/document/file/7407612/6313958-resolucion-ministerial-n-894-2024-minsa.pdf?v=1734794295',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/6313958-894-2024-minsa'
  },
  {
    id: 'nts213',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?213|251-2024)\b/i,
    title: 'Prevención y control de la anemia por deficiencia de hierro',
    citation: 'NTS N.° 213-MINSA/DGIESP-2024 · RM N.° 251-2024-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/6166763/5440166-resolucion-ministerial-n-251-2024-minsa.pdf?v=1712758346',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5440166-251-2024-minsa',
    updates: [
      {
        label: 'Modificatoria RM N.° 429-2024-MINSA (ajuste por altitud y tablas)',
        url: 'https://cdn.www.gob.pe/uploads/document/file/6498138/5670414-rm-429-2024.pdf?v=1719011740',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5670414-429-2024-minsa'
      }
    ]
  },
  {
    id: 'nts213_rm429',
    pattern: /\b429-2024(?:-MINSA)?\b/i,
    title: 'Modificatoria de la NTS 213 (adherencia, ajuste por altitud y dosis)',
    citation: 'RM N.° 429-2024-MINSA · Modificatoria NTS N.° 213',
    sectionLabel: 'Numerales 5.1, 5.3.2 (Tabla 1), 5.4, 5.6 y 6.1',
    url: 'https://cdn.www.gob.pe/uploads/document/file/6498138/5670414-rm-429-2024.pdf?v=1719011740',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5670414-429-2024-minsa'
  },
  {
    id: 'gt006_hta',
    pattern: /\b(?:Gu[ií]a\s*T[eé]cnica\s*(?:N\.?\s*[°º]?\s*)?006(?:-INS\/CETS-2026)?|093-2026(?:-INS\/PE)?)\b/i,
    title: 'Guía de Práctica Clínica para la prevención, diagnóstico y tratamiento de la hipertensión arterial en adultos',
    citation: 'Guía Técnica N.° 006-INS/CETS-2026 · RP N.° 093-2026-INS/PE',
    sectionLabel: 'Resumen PICO 1–8 y Flujogramas 1–4 (págs. PDF 15–26 y desarrollo págs. 27–318)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/9980391/8139384-guia-tecnica-n-006.pdf?v=1778951472',
    pageUrl: 'https://www.gob.pe/institucion/ins/normas-legales/8139384-000093-2026-ins-pe',
    updates: [
      {
        label: 'Resolución de Presidencia Ejecutiva N.° 093-2026-INS/PE',
        url: 'https://cdn.www.gob.pe/uploads/document/file/9980389/8139384-resolucion-de-presidencia-ejecutiva-000093-2026-pe-1.pdf?v=1778951285',
        pageUrl: 'https://www.gob.pe/institucion/ins/normas-legales/8139384-000093-2026-ins-pe'
      }
    ]
  },
  {
    id: 'hearts_hta',
    pattern: /\b(?:V[ií]a\s+de\s+Abordaje\s+HEARTS[^\n]{0,40}(?:HTA|Hipertensi[oó]n)|HEARTS\s+HTA|7085272)\b/i,
    title: 'Vía de Abordaje HEARTS para el Manejo de la Hipertensión Arterial y el Riesgo Cardiovascular (v1.1)',
    citation: 'Vía de Abordaje HEARTS HTA · RD N.° 000025-2024-DGIESP',
    sectionLabel: 'Diagnóstico, riesgo cardiovascular, protocolo de 3 pasos y seguimiento (no aplica en gestantes ni mujeres en edad fértil)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/8554212/7085272-vah-hipertension-arterial-v1-1.pdf?v=1783704198',
    pageUrl: 'https://www.gob.pe/institucion/minsa/informes-publicaciones/7085272-la-via-de-abordaje-hearts-para-el-manejo-de-la-hipertension-arterial-y-el-riesgo-cardiovascular'
  },
  {
    id: 'hearts_dm2',
    pattern: /\b(?:V[ií]a\s+de\s+Abordaje\s+HEARTS[^\n]{0,40}(?:DM-?2|Diabetes)|HEARTS\s+DM2|7085308)\b/i,
    title: 'Vía de Abordaje HEARTS para la Diabetes Mellitus 2 (v1.2)',
    citation: 'Vía de Abordaje HEARTS DM2 v1.2 · RD N.° 000025-2024-DGIESP',
    sectionLabel: 'Diagnóstico, metas de HbA1c, escalamiento terapéutico y criterios de referencia (adultos; excluye gestantes y emergencias)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/8554283/7085308-vah-diabetes-mellitus-v1-2%282%29.pdf?v=1783704286',
    pageUrl: 'https://www.gob.pe/institucion/minsa/informes-publicaciones/7085308-la-via-de-abordaje-hearts-para-la-diabetes-mellitus-2',
    updates: [
      {
        label: 'Publicación anterior HEARTS DM2 (v1.2, 2024)',
        url: 'https://cdn.www.gob.pe/uploads/document/file/6482245/5660130-manejo-de-paciente-con-diabetes-mellitus-2.pdf?v=1718397735',
        pageUrl: 'https://www.gob.pe/institucion/minsa/informes-publicaciones/7085308-la-via-de-abordaje-hearts-para-la-diabetes-mellitus-2'
      }
    ]
  },
  {
    id: 'gpc_dm2_2015',
    pattern: /\b(?:719-2015|GPC\s*DM2|Gu[ií]a\s+de\s+Pr[aá]ctica\s+Cl[ií]nica[^\n]{0,50}Diabetes\s+Mellitus\s+Tipo\s+2)\b/i,
    title: 'Guía de Práctica Clínica para el Diagnóstico, Tratamiento y Control de la Diabetes Mellitus Tipo 2 en el Primer Nivel de Atención',
    citation: 'GPC DM2 Primer Nivel · RM N.° 719-2015-MINSA',
    sectionLabel: 'Marco general DM2 en I-1 a I-4 (sin derogación formal; terapia escalonada actualizada en 2024 por HEARTS DM2)',
    url: 'https://cdn.www.gob.pe/uploads/document/file/390201/guia-de-practica-clinica-para-el-diagnostico-tratamiento-y-control-de-la-diabetes-mellitus-tipo-2-en-el-primer-nivel-de-atencion.pdf',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/193275-719-2015-minsa',
    updates: [
      {
        label: 'Grupo elaborador nueva GPC DM2 · RD N.° 004-2025-INS/CETS',
        url: 'https://cdn.www.gob.pe/uploads/document/file/7888310/6643948-resolucion-directoral-n-000004-2025-cets.pdf?v=1744053652',
        pageUrl: 'https://www.gob.pe/institucion/ins/normas-legales/6643948-004-2025-ins-cets'
      }
    ]
  }
];

export function getReferenceSources(references = '', sourceIds = []) {
  const text = String(references || '');
  const ids = new Set(Array.isArray(sourceIds) ? sourceIds : []);
  return REFERENCE_SOURCES.filter((source) => ids.has(source.id) || source.pattern.test(text));
}
