import React, { useMemo, useState } from 'react';
import {
  Play,
  ArrowRight,
  BookOpen,
  Sparkles,
  Layers,
  AlertTriangle,
  Search,
  Award,
  BarChart3,
  Lightbulb,
  Bookmark,
  CheckCircle2,
  Target,
  Shuffle
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CATEGORIES, EXAM_YEARS } from '../data/categories';
import { SERUMS_PEARLS_BY_CATEGORY } from '../data/serumsPearls';
import { pickTopicProposals } from '../data/normasClave';

const PASS_SCORE = 11;
const OFFICIAL_EXAMS = EXAM_YEARS.filter((y) => !y.isCloud && y.id !== 'all');
const LATEST_EXAM = OFFICIAL_EXAMS.find((y) => y.latest) || OFFICIAL_EXAMS[0];

function getGreeting(date) {
  const h = date.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function getFirstName(user) {
  const meta = user?.user_metadata || {};
  const full = meta.full_name || meta.name || '';
  if (full.trim()) return full.trim().split(/\s+/)[0];
  const fromEmail = (user?.email || '').split('@')[0];
  return fromEmail ? fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) : '';
}

function formatRelativeDay(iso) {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return '';
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(new Date()) - startOf(then)) / 86400000);
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 7) return `hace ${days} días`;
  return then.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
}

function dayNumber(date) {
  return Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86400000);
}

// La perla cambia una vez al día, igual para todos
function getPearlOfTheDay(date) {
  const pearls = SERUMS_PEARLS_BY_CATEGORY.all || [];
  if (pearls.length === 0) return null;
  const text = pearls[dayNumber(date) % pearls.length];
  const sep = text.indexOf(':');
  if (sep > 0 && sep < 70) {
    return { title: text.slice(0, sep).trim(), body: text.slice(sep + 1).trim() };
  }
  return { title: 'Dato clave', body: text };
}

export function HomePage({
  examHistory = [],
  mistakes = [],
  savedCount = 0,
  bankCount = 0,
  onGoToTab,
  onStartOfficialExam,
  onGenerateWithAi
}) {
  const { user } = useAuth();
  const now = useMemo(() => new Date(), []);
  const firstName = getFirstName(user);
  const greeting = getGreeting(now);
  const rawDate = now.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
  const todayLabel = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  // Propuestas de la IA: 3 temas distintos al azar en cada visita, mezclando normas y todo el temario
  const [proposals, setProposals] = useState(() => pickTopicProposals(3));

  const stats = useMemo(() => {
    const total = examHistory.length;
    const sorted = [...examHistory].sort((a, b) => new Date(a.date) - new Date(b.date));
    const last = sorted[total - 1] || null;
    const avg = total ? sorted.reduce((acc, e) => acc + (Number(e.score) || 0), 0) / total : null;
    const best = total ? Math.max(...sorted.map((e) => Number(e.score) || 0)) : null;
    const passed = sorted.filter((e) => Number(e.score) >= PASS_SCORE).length;
    const answered = sorted.reduce((acc, e) => acc + (Number(e.totalQuestions) || 0), 0);
    return { total, last, avg, best, passed, answered, recent: sorted.slice(-6) };
  }, [examHistory]);

  // Áreas con más errores pendientes de repasar
  const weakAreas = useMemo(() => {
    const counts = {};
    mistakes.forEach((q) => {
      const id = q.category && CATEGORIES[q.category] ? q.category : null;
      if (id) counts[id] = (counts[id] || 0) + 1;
    });
    const rows = Object.entries(counts)
      .map(([id, count]) => ({ id, count, cat: CATEGORIES[id] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    const max = rows[0]?.count || 1;
    return rows.map((r) => ({ ...r, width: Math.max(8, Math.round((r.count / max) * 100)) }));
  }, [mistakes]);

  const pearl = useMemo(() => getPearlOfTheDay(now), [now]);
  const mistakesCount = mistakes.length;

  const studyFocus = useMemo(() => {
    if (mistakesCount > 0) {
      return {
        label: 'Siguiente paso',
        title: `${mistakesCount} ${mistakesCount === 1 ? 'error pendiente' : 'errores pendientes'}`,
        detail: 'Repasa los fallos guardados antes de abrir otro simulacro.',
        action: 'Repasar errores',
        onClick: () => onGoToTab('mistakes')
      };
    }

    if (stats.total === 0) {
      return {
        label: 'Siguiente paso',
        title: 'Banco oficial de preguntas',
        detail: 'Explora preguntas por tema antes de tu primer simulacro.',
        action: 'Abrir modo tutor',
        onClick: () => onGoToTab('tutor')
      };
    }

    return {
      label: 'Siguiente paso',
      title: 'Revisa tu progreso',
      detail: 'Compara notas y elige qué área merece otra sesión.',
      action: 'Ver progreso',
      onClick: () => onGoToTab('analytics')
    };
  }, [mistakesCount, onGoToTab, stats.total]);

  const statusLine = stats.last
    ? `Tu último simulacro fue ${formatRelativeDay(stats.last.date)}: ${Number(stats.last.score).toFixed(2)} de 20. Sigue con casos nuevos creados por la IA.`
    : 'La IA crea casos nuevos en cada sesión, a partir de las normas del MINSA y de lo que más viene en el examen.';

  const modules = [
    { id: 'ai', title: 'Generador IA', meta: 'Casos inéditos', icon: Sparkles, isAi: true },
    { id: 'tutor', title: 'Modo tutor', meta: `${bankCount} oficiales`, icon: BookOpen },
    {
      id: 'mistakes',
      title: 'Banco de errores',
      meta: mistakesCount > 0 ? `${mistakesCount} por repasar` : 'Sin pendientes',
      icon: AlertTriangle,
      tone: mistakesCount > 0 ? 'danger' : null
    },
    { id: 'flashcards', title: 'Flashcards', meta: 'Repaso rápido', icon: Layers },
    { id: 'search', title: 'Buscador', meta: `${bankCount} en el banco`, icon: Search },
    { id: 'academies', title: 'Academias', meta: 'Ranking', icon: Award }
  ];

  const scorePct = (value) => `${Math.min(100, Math.max(0, (value / 20) * 100))}%`;

  return (
    <div className="home-view" id="home-dashboard">
      <section className="home-hero" aria-labelledby="home-greeting">
        <div className="home-hero-main panel-card">
          <img className="home-hero-img" src="/img/portada-ia.jpg" alt="" aria-hidden="true" width="1376" height="768" />

          <div className="home-hero-content">
            <span className="home-context">Panel de estudio · {todayLabel}</span>
            <h1 id="home-greeting" className="home-greeting">
              Preparación SERUMS para Medicina Humana
            </h1>
            <p className="home-lead">
              {firstName ? `${greeting}, ${firstName}. ` : ''}{statusLine}
            </p>

            <div className="home-ai-pick" aria-label="Temas que te propone la IA">
              <span className="home-ai-pick-label">
                <Sparkles size={15} />
                La IA te propone:
              </span>
              {proposals.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="home-ai-chip"
                  onClick={() => onGenerateWithAi(p.topic)}
                  title={`Generar un caso de ${p.label}`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                className="home-ai-shuffle"
                onClick={() => setProposals(pickTopicProposals(3))}
                aria-label="Ver otros temas"
                title="Ver otros temas"
              >
                <Shuffle size={14} />
              </button>
            </div>

            <div className="home-hero-actions">
              <button
                type="button"
                id="btn-home-generate-ai"
                className="btn-primary home-ai-btn"
                onClick={() => onGenerateWithAi('')}
                title="La IA elige un tema de todas las normas y del temario SERUMS"
              >
                <Sparkles size={17} />
                <span>Generar caso con IA</span>
              </button>
              <button
                type="button"
                id="btn-home-start-exam"
                className="btn-secondary"
                onClick={() => onStartOfficialExam(LATEST_EXAM.id)}
              >
                <Play size={16} />
                <span>Simulacro {LATEST_EXAM.short}</span>
              </button>
            </div>

            <div className="home-study-route">
              <Target size={18} aria-hidden="true" />
              <div className="home-study-route-copy">
                <span>{studyFocus.label}</span>
                <strong>{studyFocus.title}</strong>
                <p>{studyFocus.detail}</p>
              </div>
              <button type="button" onClick={studyFocus.onClick}>
                <span>{studyFocus.action}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <aside className="home-score panel-card" aria-labelledby="home-score-title">
          <div className="home-score-head">
            <h2 id="home-score-title" className="home-card-title">Tu nota</h2>
            {stats.total > 0 && (
              <button type="button" className="home-link-btn" onClick={() => onGoToTab('analytics')}>
                Ver progreso <ArrowRight size={14} />
              </button>
            )}
          </div>

          {stats.total === 0 ? (
            <div className="home-score-empty">
              <Target size={20} aria-hidden="true" />
              <p>Aún no tienes simulacros. Tu nota promedio y tu mejor nota aparecerán aquí.</p>
            </div>
          ) : (
            <>
              <div className="home-score-value">
                <span className="home-score-num">{stats.avg.toFixed(2)}</span>
                <span className="home-score-unit">promedio de 20</span>
              </div>

              <div className="home-meter" role="img" aria-label={`Promedio ${stats.avg.toFixed(2)} y mejor nota ${stats.best.toFixed(2)} sobre 20. Referencia ${PASS_SCORE}.`}>
                <div className="home-meter-track">
                  <div
                    className={`home-meter-fill ${stats.avg >= PASS_SCORE ? 'is-pass' : 'is-fail'}`}
                    style={{ width: scorePct(stats.avg) }}
                  />
                  <span className="home-meter-ref" style={{ left: scorePct(PASS_SCORE) }} />
                  <span className="home-meter-best" style={{ left: scorePct(stats.best) }} />
                </div>
                <div className="home-meter-scale" aria-hidden="true">
                  <span>0</span>
                  <span style={{ left: scorePct(PASS_SCORE) }}>11</span>
                  <span>20</span>
                </div>
              </div>

              <dl className="home-score-facts">
                <div>
                  <dt>Mejor nota</dt>
                  <dd>{stats.best.toFixed(2)}</dd>
                </div>
                <div>
                  <dt>Aprobados</dt>
                  <dd>{stats.passed} de {stats.total}</dd>
                </div>
              </dl>

              <div className="home-recent" aria-label="Últimas notas">
                {stats.recent.map((e, i) => {
                  const s = Number(e.score) || 0;
                  return (
                    <span
                      key={`${e.date}-${i}`}
                      className={`home-recent-pill ${s >= PASS_SCORE ? 'is-pass' : 'is-fail'}`}
                      title={new Date(e.date).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' })}
                    >
                      {s.toFixed(1)}
                    </span>
                  );
                })}
              </div>
            </>
          )}
        </aside>
      </section>

      <section className="home-kpis" aria-label="Resumen">
        <div className="home-kpi">
          <span className="home-kpi-icon"><CheckCircle2 size={17} /></span>
          <span className="home-kpi-val">{stats.total}</span>
          <span className="home-kpi-lbl">{stats.total === 1 ? 'Simulacro terminado' : 'Simulacros terminados'}</span>
        </div>
        <div className="home-kpi">
          <span className="home-kpi-icon"><BarChart3 size={17} /></span>
          <span className="home-kpi-val">{stats.answered}</span>
          <span className="home-kpi-lbl">Preguntas en simulacros</span>
        </div>
        <button type="button" className="home-kpi is-button" onClick={() => onGoToTab('mistakes')}>
          <span className={`home-kpi-icon ${mistakesCount > 0 ? 'is-danger' : ''}`}><AlertTriangle size={17} /></span>
          <span className="home-kpi-val">{mistakesCount}</span>
          <span className="home-kpi-lbl">Errores por repasar</span>
        </button>
        <div className="home-kpi">
          <span className="home-kpi-icon"><Bookmark size={17} /></span>
          <span className="home-kpi-val">{savedCount}</span>
          <span className="home-kpi-lbl">{savedCount === 1 ? 'Pregunta guardada' : 'Preguntas guardadas'}</span>
        </div>
      </section>

      <div className="home-grid">
        <section className="home-block" aria-labelledby="home-modules-title">
          <h2 id="home-modules-title" className="home-section-title">Sigue estudiando</h2>
          <div className="home-modules">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`home-module panel-card ${m.isAi ? 'is-ai' : ''}`}
                  onClick={() => onGoToTab(m.id)}
                >
                  <span className={`home-module-icon ${m.tone === 'danger' ? 'is-danger' : ''}`}>
                    <Icon size={18} />
                  </span>
                  <span className="home-module-text">
                    <span className="home-module-title">
                      {m.title}
                      {m.isAi && <span className="home-ai-badge">IA</span>}
                    </span>
                    <span className={`home-module-meta ${m.tone === 'danger' ? 'is-danger' : ''}`}>{m.meta}</span>
                  </span>
                  <ArrowRight size={15} className="home-module-arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="home-block" aria-labelledby="home-exams-title">
          <h2 id="home-exams-title" className="home-section-title">Exámenes oficiales</h2>
          <div className="home-exams panel-card">
            {OFFICIAL_EXAMS.map((exam) => (
              <button
                key={exam.id}
                type="button"
                className={`home-exam ${exam.latest ? 'is-latest' : ''}`}
                onClick={() => onStartOfficialExam(exam.id)}
              >
                <span className="home-exam-name">{exam.short}</span>
                {exam.latest && <span className="latest-badge">Último</span>}
                <span className="home-exam-meta">{exam.count} preguntas</span>
                <ArrowRight size={15} className="home-exam-arrow" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        <div className="home-side">
          <section className="panel-card home-card" aria-labelledby="home-weak-title">
            <h2 id="home-weak-title" className="home-card-title">Áreas a reforzar</h2>
            {weakAreas.length === 0 ? (
              <p className="home-card-empty">
                Cuando falles preguntas, aquí verás las áreas que más te cuestan.
              </p>
            ) : (
              <ul className="home-weak-list">
                {weakAreas.map((row) => (
                  <li key={row.id}>
                    <div className="home-weak-labels">
                      <span>{row.cat.shortName}</span>
                      <span>{row.count} {row.count === 1 ? 'error' : 'errores'}</span>
                    </div>
                    <div className="home-weak-track" aria-hidden="true">
                      <span style={{ width: `${row.width}%`, background: row.cat.color }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {pearl && (
            <section className="panel-card home-card home-pearl" aria-labelledby="home-pearl-title">
              <div className="home-pearl-head">
                <Lightbulb size={17} aria-hidden="true" />
                <h2 id="home-pearl-title" className="home-card-title">Perla del día</h2>
              </div>
              <p className="home-pearl-title">{pearl.title}</p>
              <p className="home-pearl-body" title={pearl.body}>{pearl.body}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomePage;
