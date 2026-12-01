import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Copy, Check, ArrowRight } from 'lucide-react';
// El SQL mostrado es el mismo archivo que se ejecuta en Supabase (evita copias desactualizadas)
import sqlSchema from '../../data/supabase_schema.sql?raw';
import { GROQ_MODEL } from '../../services/aiService';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://<proyecto>.supabase.co';

// Límites del plan gratuito de Groq
const GROQ_MODELS = [
  { id: 'openai/gpt-oss-120b', perMinute: '30', perDay: '1,000', tokensPerDay: '200,000', latency: '~2.5 s' },
  { id: 'qwen/qwen3.8-27b', perMinute: '30', perDay: '1,000', tokensPerDay: '2,000,000', latency: '~1.8 s' }
];

const STUDENT_TABS = [
  { id: 'guia', label: 'Cómo usarla' },
  { id: 'normas', label: 'Normas técnicas' },
  { id: 'regiones', label: 'Casos por región' }
];

const TECH_TABS = [
  { id: 'ia', label: 'IA y cuotas' },
  { id: 'datos', label: 'Base de datos' },
  { id: 'google', label: 'Acceso con Google' }
];

const START_STEPS = [
  {
    title: 'Haz un simulacro completo',
    body: 'Elige el 2026-II y resuélvelo en 120 minutos, sin pausas, como el día del examen.',
    tab: 'exam',
    cta: 'Ir al simulacro'
  },
  {
    title: 'Repasa lo que fallaste',
    body: 'Cada pregunta que fallas se guarda sola en Errores. Vuelve a resolverlas hasta que ya no las falles.',
    tab: 'mistakes',
    cta: 'Ir a mis errores'
  },
  {
    title: 'Refuerza por área',
    body: 'En el modo tutor filtras por área, como Salud Pública o Pediatría, y ves la clave apenas respondes.',
    tab: 'tutor',
    cta: 'Ir al modo tutor'
  }
];

const MODULES = [
  ['Simulacro', '100 preguntas oficiales con cronómetro. Al terminar ves tu nota de 0 a 20 y tus aciertos por área.'],
  ['Modo tutor', 'Una pregunta a la vez, con la clave al instante y, cuando existe, el comentario y la norma de referencia.'],
  ['Generador IA', 'Casos nuevos por área y dificultad. La IA puede equivocarse: contrasta cada clave con la norma vigente.'],
  ['Flashcards', 'El caso por delante y la clave por detrás, para repasos cortos.'],
  ['Errores', 'Tus preguntas falladas y las que guardaste con el marcador.'],
  ['Progreso', 'Tus notas, tu promedio y el historial de cada simulacro.'],
  ['Buscador', 'Encuentra un tema en las 500 preguntas oficiales: dengue, anemia, Zuspan…']
];

const SHORTCUTS = [
  [['A', 'B', 'C', 'D'], 'Responder (también 1 a 4)'],
  [['←', '→'], 'Pregunta anterior o siguiente'],
  [['F'], 'Marcar para revisar'],
  [['Espacio'], 'Voltear la flashcard'],
  [['1', '2', '3'], 'Calificar la flashcard'],
  [['Esc'], 'Cerrar una ventana']
];

const NORMS = [
  {
    code: 'Guía Técnica N.° 006-INS/CETS-2026 y Vía HEARTS HTA (RD N.° 000025-2024-DGIESP)',
    body: 'HTA en adultos ≥ 18 años: umbral ≥ 140/90 mmHg (o ≥ 130/80 en alto riesgo/DM2/ERC/ECV). Terapia combinada de inicio con IECA/ARA II + BCC o tiazida; en protocolo HEARTS pasos 1–3 con losartán o enalapril + amlodipino + hidroclorotiazida y evaluación mensual.'
  },
  {
    code: 'Vía HEARTS DM2 v1.2 (RD N.° 000025-2024-DGIESP) y RM N.° 719-2015-MINSA',
    body: 'Diabetes tipo 2 en el primer nivel: diagnóstico con glucemia en ayunas ≥ 126 mg/dL (confirmada ≤ 72 h) o aleatoria > 200 mg/dL con síntomas. Meta HbA1c < 7 % (< 8 % en adulto mayor/fragilidad). Escalamiento con metformina 500–850 mg y gliclazida 30–60 mg; atorvastatina 20 mg desde los 40 años (40 mg + AAS 100 mg si hay ECV).'
  },
  {
    code: 'NTS N.° 246-MINSA/DGIESP-2026 (RM 561-2026) y NTS 242-2026 (Cadena de frío)',
    body: 'Esquema Nacional de Inmunizaciones por curso de vida (BCG ≥ 1,500 g, Hexavalente/Pentavalente, Tdap 20–36 sem, VRS 32–36 sem y monoclonal nirsevimab, VPH dosis única a los 11 años) y cadena de frío estricta de +2 °C a +8 °C.'
  },
  {
    code: 'NTS N.° 213-MINSA/DGIESP-2024 y RM N.° 429-2024-MINSA (Anemia)',
    body: 'Ajuste de Hb por altitud desde 500 msnm, adherencia adecuada ≥ 75 % mensual, prevención 2 mg/kg/día (< 24 m) o 30 mg/día (24–59 m) y tratamiento 3 mg/kg/día durante 6 meses continuos.'
  },
  {
    code: 'NTS N.° 221-MINSA/DGIESP-2024 (RM 894-2024, Tuberculosis)',
    body: 'Sintomático respiratorio ≥ 15 días, diagnóstico molecular rápido (GeneXpert/PDRm), esquema sensible 2(HREZ) diario 50 dosis + 4(HR) diario 100 dosis y TPT semanal 3HP en mayores de 2 años.'
  },
  {
    code: 'NTS N.° 211-MINSA/DGIESP-2024 y NTS N.° 198-MINSA/DIGESA-2023 (Dengue)',
    body: 'Control vectorial con pyriproxyfen al 100 % en escenarios II y III, hidratación isotónica con NaCl 0,9 % en grupo B2 (10 mL/kg en 1 h) y contraindicación de AINE e intramuscular.'
  },
  {
    code: 'NTS N.° 105-MINSA/DGSP-V.01 y RM N.° 686-2023-MINSA (Salud Materna)',
    body: 'Control prenatal reenfocado (≥ 6 controles y ecografías basales), hemorragia posparto (4T, oxitocina, ácido tranexámico 1 g EV < 3 h) y preeclampsia severa (esquema Zuspan: bolo 4 g + 1–2 g/h de sulfato de magnesio).'
  },
  {
    code: 'NTS N.° 021-MINSA/DGSP-V.03 (RM 546-2011, Categorización de EESS)',
    body: 'Categorías I-1 a III-2 asignadas por la autoridad sanitaria regional (DIRESA/GERESA/DIRIS), UPSS mínimas, actividades obligatorias por capacidad resolutiva y cartera de servicios en el primer nivel.'
  }
];

const REGIONS = [
  ['Puno', 'Macusani (4,315 m), Asillo, Cojata'],
  ['Cusco', 'Espinar (3,928 m), Quillabamba, Paucartambo'],
  ['VRAEM y Ayacucho', 'Llochegua, Chuschi, Puquio'],
  ['Junín', 'San Martín de Pangoa, Pichanaqui, Tarma'],
  ['Amazonas', 'Nieva (awajún), Imaza, Lamud'],
  ['San Martín', 'Juanjuí, Jepelacio, San Pablo'],
  ['Piura', 'Canchaque, Paimas, Lancones (frontera)'],
  ['Cajamarca', 'San Ignacio, Chota, Jaén'],
  ['Huancavelica', 'Pampas (3,276 m), Lircay'],
  ['Áncash', 'Chavín de Huántar, Marcará'],
  ['Costa sur', 'Paracas, Pisco, Palpa, Nazca'],
  ['Arequipa', 'Chivay, Colca (3,635 m)']
];

export function DocsModal({ isOpen, onClose, showTechnical = false, onGoToTab }) {
  const [activeTab, setActiveTab] = useState('guia');
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs = showTechnical ? [...STUDENT_TABS, ...TECH_TABS] : STUDENT_TABS;
  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : 'guia';

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content docs-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="docs-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="docs-head">
          <div>
            <h2 id="docs-title" className="docs-title">Guía de CODESOFT</h2>
            <p className="docs-sub">Cómo sacarle provecho al simulador antes del examen.</p>
          </div>
          <button type="button" className="tool-icon-btn" onClick={onClose} aria-label="Cerrar la guía" title="Cerrar (Esc)">
            <X size={18} />
          </button>
        </header>

        <div className="docs-tabs" role="tablist" aria-label="Secciones de la guía">
          {tabs.map((t, idx) => (
            <React.Fragment key={t.id}>
              {showTechnical && idx === STUDENT_TABS.length && <span className="docs-tabs-sep" aria-hidden="true" />}
              <button
                type="button"
                role="tab"
                id={`docs-tab-${t.id}`}
                aria-selected={currentTab === t.id}
                aria-controls="docs-panel"
                className={`chip ${currentTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            </React.Fragment>
          ))}
        </div>

        <div className="docs-body" id="docs-panel" role="tabpanel" aria-labelledby={`docs-tab-${currentTab}`}>
          {currentTab === 'guia' && (
            <>
              <h3 className="docs-h3">Por dónde empezar</h3>
              <ol className="docs-steps">
                {START_STEPS.map((step, idx) => (
                  <li key={step.title} className="docs-step">
                    <span className="step-dot" aria-hidden="true">{idx + 1}</span>
                    <div>
                      <p className="docs-step-title">{step.title}</p>
                      <p className="docs-text">{step.body}</p>
                      {onGoToTab && (
                        <button type="button" className="link-btn docs-step-link" onClick={() => onGoToTab(step.tab)}>
                          {step.cta}
                          <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              <h3 className="docs-h3">Qué hace cada módulo</h3>
              <dl className="docs-modules">
                {MODULES.map(([name, desc]) => (
                  <div key={name} className="docs-module">
                    <dt>{name}</dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>

              <h3 className="docs-h3">Cómo se calcula la nota</h3>
              <p className="docs-text">
                En este simulador cada acierto vale 20 entre el número de preguntas: 0.20 puntos en un examen de 100.
                Las respuestas incorrectas y en blanco no restan. Usamos 11 como nota de referencia para marcar un resultado como aprobado.
              </p>

              <h3 className="docs-h3">Atajos de teclado</h3>
              <dl className="docs-shortcuts">
                {SHORTCUTS.map(([keys, desc]) => (
                  <div key={desc} className="docs-shortcut">
                    <dt>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>

              <h3 className="docs-h3">Dónde se guarda tu avance</h3>
              <p className="docs-text">
                Tus errores, preguntas guardadas e historial se guardan en este navegador y, con tu cuenta, se respaldan en la nube para verlos desde otro equipo.
              </p>

              <h3 className="docs-h3">Marco del examen y actualización normativa</h3>
              <p className="docs-text">
                El banco oficial reúne los 5 cuadernillos del MINSA (2024-II a 2026-II). Tras el fallo de la Corte Suprema notificado el 30 de noviembre de 2026 que anula el DS N.° 013-2024-SA, cualquier cambio oficial en la modalidad de evaluación futura queda sujeto a su publicación en el diario oficial El Peruano y a las directivas del MINSA; el contenido clínico de las NTS y guías técnicas vigentes sigue siendo la base central de preparación.
              </p>
            </>
          )}

          {currentTab === 'normas' && (
            <>
              <h3 className="docs-h3" style={{ marginTop: 0 }}>Normas técnicas clave para el SERUMS</h3>
              <p className="docs-text">Resumen de los puntos que más se preguntan. Lee siempre la norma completa y vigente.</p>
              <div className="docs-cards">
                {NORMS.map((n) => (
                  <div key={n.code} className="docs-card">
                    <p className="docs-card-title">{n.code}</p>
                    <p className="docs-text">{n.body}</p>
                  </div>
                ))}
              </div>
              <a className="docs-external" href="https://bvs.minsa.gob.pe" target="_blank" rel="noopener noreferrer">
                Normas completas en la Biblioteca Virtual en Salud del MINSA
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </>
          )}

          {currentTab === 'regiones' && (
            <>
              <h3 className="docs-h3" style={{ marginTop: 0 }}>Casos ambientados en 25 regiones</h3>
              <p className="docs-text">
                El generador IA sitúa sus casos en 47 establecimientos del primer nivel, con su altitud, su provincia y su realidad epidemiológica. Algunos ejemplos:
              </p>
              <dl className="docs-regions">
                {REGIONS.map(([region, places]) => (
                  <div key={region} className="docs-region">
                    <dt>{region}</dt>
                    <dd>{places}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {currentTab === 'ia' && (
            <>
              <div className="docs-row-head">
                <h3 className="docs-h3" style={{ margin: 0 }}>Límites del plan gratuito de Groq</h3>
                <a className="docs-external" href="https://console.groq.com/docs/rate-limits" target="_blank" rel="noopener noreferrer">
                  Documentación de Groq <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
              <div className="docs-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Modelo</th>
                      <th>Por minuto</th>
                      <th>Por día</th>
                      <th>Tokens por día</th>
                      <th>Respuesta</th>
                    </tr>
                  </thead>
                  <tbody>
                    {GROQ_MODELS.map((m) => (
                      <tr key={m.id}>
                        <td>{m.id === GROQ_MODEL ? <><strong>{m.id}</strong> (activo)</> : m.id}</td>
                        <td>{m.perMinute}</td>
                        <td>{m.perDay}</td>
                        <td>{m.tokensPerDay}</td>
                        <td>{m.latency}</td>
                      </tr>
                    ))}
                    <tr>
                      <td>NVIDIA NIM (Llama 3.2 Vision)</td>
                      <td>10</td>
                      <td>1,000 créditos</td>
                      <td>Variable</td>
                      <td>~24 s</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul className="docs-list">
                <li>El límite diario se reinicia a las 00:00 UTC (7:00 p. m. en Perú).</li>
                <li>El plan gratuito no genera cobros.</li>
                <li>
                  Puedes crear más claves en{' '}
                  <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="link-btn">console.groq.com</a>.
                </li>
              </ul>
            </>
          )}

          {currentTab === 'datos' && (
            <>
              <div className="docs-row-head">
                <h3 className="docs-h3" style={{ margin: 0 }}>Esquema de la base de datos (PostgreSQL)</h3>
                <button type="button" className="action-btn" onClick={() => copyToClipboard(sqlSchema)}>
                  {copiedSql ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedSql ? 'Copiado' : 'Copiar SQL'}</span>
                </button>
              </div>
              <p className="docs-text">
                Las preguntas guardan cada alternativa en su propia columna (option_a a option_d) para leerlas y exportarlas sin transformaciones.
              </p>
              <pre className="docs-pre">{sqlSchema}</pre>
              <p className="docs-card-title" style={{ marginTop: '1rem' }}>Variables de entorno (Netlify o .env)</p>
              <pre className="docs-pre">{`VITE_SUPABASE_URL=${SUPABASE_URL}
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_AI_BASE_URL=https://api.groq.com/openai/v1
VITE_AI_API_KEY=gsk_...
VITE_AI_MODEL=qwen/qwen3.8-27b`}</pre>
            </>
          )}

          {currentTab === 'google' && (
            <>
              <div className="docs-row-head">
                <h3 className="docs-h3" style={{ margin: 0 }}>Activar el acceso con Google en Supabase</h3>
                <a className="docs-external" href="https://supabase.com/docs/guides/auth/social-login/auth-google" target="_blank" rel="noopener noreferrer">
                  Documentación de Supabase <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
              <ol className="docs-steps">
                <li className="docs-step">
                  <span className="step-dot" aria-hidden="true">1</span>
                  <div>
                    <p className="docs-step-title">Crea las credenciales en Google Cloud</p>
                    <p className="docs-text">
                      En <a className="link-btn" href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer">Google Cloud Console, Credenciales</a>, crea un ID de cliente OAuth 2.0 de tipo aplicación web y agrega como URI de redirección la URL de callback de tu proyecto:
                    </p>
                    <pre className="docs-pre">{`${SUPABASE_URL}/auth/v1/callback`}</pre>
                  </div>
                </li>
                <li className="docs-step">
                  <span className="step-dot" aria-hidden="true">2</span>
                  <div>
                    <p className="docs-step-title">Activa Google en Supabase</p>
                    <p className="docs-text">
                      En Authentication, Providers, activa Google y pega el Client ID y el Client Secret. Guarda los cambios.
                    </p>
                  </div>
                </li>
                <li className="docs-step">
                  <span className="step-dot" aria-hidden="true">3</span>
                  <div>
                    <p className="docs-step-title">Prueba el botón «Continuar con Google»</p>
                    <p className="docs-text">
                      Al entrar, los errores, las guardadas y el historial de cada usuario se respaldan en su cuenta.
                    </p>
                  </div>
                </li>
              </ol>
            </>
          )}
        </div>

        <footer className="docs-foot">
          <span>CODESOFT SERUMS · plataforma independiente, no afiliada al MINSA</span>
          <button type="button" className="btn-secondary" onClick={onClose}>Cerrar</button>
        </footer>
      </div>
    </div>
  );
}
