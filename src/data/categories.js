export const CATEGORIES = {
  all: {
    id: 'all',
    name: 'Todas las Áreas del Temario',
    shortName: 'Todas',
    icon: 'Layers',
    color: 'var(--cat-all)',
    bgColor: 'color-mix(in oklab, var(--cat-all) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-all) 32%, transparent)',
    description: 'Banco completo de preguntas oficiales SERUMS Medicina MINSA'
  },
  salud_publica: {
    id: 'salud_publica',
    name: 'Área 1: Salud Pública',
    shortName: 'Salud Pública',
    icon: 'Activity',
    color: 'var(--cat-salud)',
    bgColor: 'color-mix(in oklab, var(--cat-salud) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-salud) 32%, transparent)',
    description: 'FESP, epidemiología, brotes, vigilancia, determinantes, residuos sólidos y bioseguridad'
  },
  gestion_aps: {
    id: 'gestion_aps',
    name: 'Área 5: Gestión de Servicios de Salud y APS',
    shortName: 'Gestión y APS',
    icon: 'Building2',
    color: 'var(--cat-gestion)',
    bgColor: 'color-mix(in oklab, var(--cat-gestion) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-gestion) 32%, transparent)',
    description: 'Categorización I-1 a I-4, RIS, PEI/POI (Unidad Ejecutora), SISMED, cartera de servicios y calidad'
  },
  medicina_interna: {
    id: 'medicina_interna',
    name: 'Área 2: Cuidado Integral - Medicina del Adulto',
    shortName: 'Medicina Interna',
    icon: 'Stethoscope',
    color: 'var(--cat-interna)',
    bgColor: 'color-mix(in oklab, var(--cat-interna) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-interna) 32%, transparent)',
    description: 'TBC (NTS 221), Dengue (NTS MINSA), VIH/PrEP, diabetes, hipertensión e intoxicaciones'
  },
  pediatria: {
    id: 'pediatria',
    name: 'Área 2: Cuidado Integral - Niño y Adolescente',
    shortName: 'Pediatría',
    icon: 'Baby',
    color: 'var(--cat-pediatria)',
    bgColor: 'color-mix(in oklab, var(--cat-pediatria) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-pediatria) 32%, transparent)',
    description: 'NTS Anemia 2024, esquema nacional de vacunación, ESAVI, cadena de frío y CRED'
  },
  gineco_obstetricia: {
    id: 'gineco_obstetricia',
    name: 'Área 2: Cuidado Integral - Salud Materna',
    shortName: 'Gineco-Obstetricia',
    icon: 'HeartPulse',
    color: 'var(--cat-gineco)',
    bgColor: 'color-mix(in oklab, var(--cat-gineco) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-gineco) 32%, transparent)',
    description: 'Control prenatal, emergencias obstétricas, preeclampsia (Zuspan), Código Rojo y parto vertical'
  },
  cirugia_trauma: {
    id: 'cirugia_trauma',
    name: 'Área 2: Cuidado Integral - Urgencias y Cirugía',
    shortName: 'Cirugía y Trauma',
    icon: 'Scissors',
    color: 'var(--cat-cirugia)',
    bgColor: 'color-mix(in oklab, var(--cat-cirugia) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-cirugia) 32%, transparent)',
    description: 'Manejo inicial de urgencias, abdomen agudo, shock trauma inicial, quemaduras y triaje'
  },
  etica_legal: {
    id: 'etica_legal',
    name: 'Áreas 3 y 4: Ética, Interculturalidad e Investigación',
    shortName: 'Ética y Ley',
    icon: 'Scale',
    color: 'var(--cat-etica)',
    bgColor: 'color-mix(in oklab, var(--cat-etica) 10%, transparent)',
    borderColor: 'color-mix(in oklab, var(--cat-etica) 32%, transparent)',
    description: 'Deontología médica, función pública, medicina tradicional, consentimiento informado y metodología'
  }
};

export const EXAM_YEARS = [
  { id: '2026-II', name: 'SERUMS 2026-II', short: '2026-II', count: 100, latest: true },
  { id: '2026-I', name: 'SERUMS 2026-I', short: '2026-I', count: 100 },
  { id: '2025-II', name: 'SERUMS 2025-II', short: '2025-II', count: 100 },
  { id: '2025-I', name: 'SERUMS 2025-I', short: '2025-I', count: 100 },
  { id: '2024-II', name: 'SERUMS 2024-II', short: '2024-II', count: 100 },
  { id: 'cloud_ia', name: 'Banco IA en la nube', short: 'Banco IA', isCloud: true },
  { id: 'all', name: 'Los 5 procesos juntos', short: 'Todos', count: 500 }
];
