// Registro pequeño de fuentes primarias comprobadas en el portal oficial del MINSA.
// "url" abre el PDF de la norma en el CDN de gob.pe: la ficha ("pageUrl") a veces rechaza navegadores
// con el error 418 "No se pudo procesar la solicitud", mientras que el PDF sigue disponible.
// Las referencias sin una coincidencia exacta se muestran como no verificadas.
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
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?246|561-2026)\b/i,
    title: 'Esquema Nacional de Inmunizaciones',
    citation: 'NTS N.° 246-MINSA/DGIESP-2026 · RM N.° 561-2026-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/10154198/8265031-nts-n-246-minsa-digiesp-2026-parte-1.pdf?v=1781371017',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/8265031-561-2026-minsa',
    updates: [
      {
        label: 'NTS N.° 246, parte 2',
        url: 'https://cdn.www.gob.pe/uploads/document/file/10154199/8265031-nts-n-246-minsa-digiesp-2026-parte-2.pdf?v=1781371017'
      }
    ]
  },
  {
    id: 'nts105',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?105|827-2013|686-2023)\b/i,
    title: 'Atención integral de salud materna',
    citation: 'NTS N.° 105-MINSA/DGSP-V.01 · RM N.° 827-2013-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/202170/198935_RM827_2013_MINSA.pdf20180926-32492-1iuyz6n.pdf?v=1594243717',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/198935-2013-minsa',
    updates: [
      {
        label: 'Modificatoria RM N.° 686-2023-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/4868908/Resoluci%C3%B3n%20Ministerial%20N%C2%B0%20686-2023-MINSA.pdf?v=1689779032',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/4440627-686-2023-minsa'
      }
    ]
  },
  {
    id: 'nts221',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?221|894-2024)\b/i,
    title: 'Prevención y control de la tuberculosis',
    citation: 'NTS N.° 221-MINSA/DGIESP-2024 · RM N.° 894-2024-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/7407612/6313958-resolucion-ministerial-n-894-2024-minsa.pdf?v=1734794295',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/6313958-894-2024-minsa'
  },
  {
    id: 'nts213',
    pattern: /\b(?:NTS\s*(?:N\s*[.]?\s*[°º]?\s*)?213|251-2024|429-2024)\b/i,
    title: 'Prevención y control de la anemia por deficiencia de hierro',
    citation: 'NTS N.° 213-MINSA/DGIESP-2024 · RM N.° 251-2024-MINSA',
    url: 'https://cdn.www.gob.pe/uploads/document/file/6166763/5440166-resolucion-ministerial-n-251-2024-minsa.pdf?v=1712758346',
    pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5440166-251-2024-minsa',
    updates: [
      {
        label: 'Modificatoria RM N.° 429-2024-MINSA',
        url: 'https://cdn.www.gob.pe/uploads/document/file/6498138/5670414-rm-429-2024.pdf?v=1719011740',
        pageUrl: 'https://www.gob.pe/institucion/minsa/normas-legales/5670414-429-2024-minsa'
      }
    ]
  }
];

export function getReferenceSources(references = '', sourceIds = []) {
  const text = String(references || '');
  const ids = new Set(Array.isArray(sourceIds) ? sourceIds : []);
  return REFERENCE_SOURCES.filter((source) => ids.has(source.id) || source.pattern.test(text));
}
