import React, { useMemo } from 'react';
import { CATEGORIES, EXAM_YEARS } from '../data/categories';
import { QUESTIONS_DATA } from '../data/questionsData';

const LATEST_EXAM = EXAM_YEARS.find((y) => y.latest) || EXAM_YEARS[0];

function formatDuration(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins} min ${String(secs).padStart(2, '0')} s`;
}

export function AnalyticsPage({
  examHistory = [],
  mistakesCount = 0,
  savedCount = 0
}) {
  const totalExams = examHistory.length;
  const avgScore = totalExams > 0
    ? (examHistory.reduce((acc, curr) => acc + curr.score, 0) / totalExams).toFixed(2)
    : null;
  const maxScore = totalExams > 0 ? Math.max(...examHistory.map((e) => e.score)).toFixed(2) : null;
  const recent = examHistory.slice(-8);

  // Reparto por área del último examen oficial (clasificación automática por tema)
  const latestDistribution = useMemo(() => {
    const qs = QUESTIONS_DATA.filter((q) => q.year === LATEST_EXAM.id);
    const counts = {};
    qs.forEach((q) => { counts[q.category] = (counts[q.category] || 0) + 1; });
    return Object.entries(counts)
      .map(([id, count]) => ({ id, count, cat: CATEGORIES[id] || { shortName: id, color: 'var(--primary)' } }))
      .sort((a, b) => b.count - a.count)
      .map((row) => ({ ...row, percent: qs.length ? Math.round((row.count / qs.length) * 100) : 0 }));
  }, []);
  const maxCount = latestDistribution[0]?.count || 1;

  const tiles = [
    { label: 'Simulacros terminados', value: totalExams, note: totalExams === 1 ? 'intento guardado' : 'intentos guardados' },
    { label: 'Nota promedio', value: avgScore ?? '—', note: 'escala de 0 a 20' },
    { label: 'Mejor nota', value: maxScore ?? '—', note: maxScore && Number(maxScore) >= 11 ? 'sobre la referencia de 11' : 'referencia: 11.00' },
    { label: 'Errores por repasar', value: mistakesCount, note: `${savedCount} ${savedCount === 1 ? 'pregunta guardada' : 'preguntas guardadas'}` }
  ];

  return (
    <div className="analytics-view" id="analytics-view">
      <header className="page-head">
        <div>
          <span className="eyebrow">Progreso</span>
          <h1 className="page-title">Tu avance en los simulacros</h1>
        </div>
      </header>

      <div className="tile-grid">
        {tiles.map((t) => (
          <div key={t.label} className="stat-box">
            <div className="stat-box-lbl" style={{ marginTop: 0, marginBottom: '0.35rem' }}>{t.label}</div>
            <div className="stat-box-val">{t.value}</div>
            <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{t.note}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        <section className="panel-card analytics-panel" aria-labelledby="dist-title">
          <h2 id="dist-title" className="analytics-title">Cómo se repartió el {LATEST_EXAM.short}</h2>
          <p className="analytics-sub">Preguntas por área del temario, de 100. Clasificación automática por tema.</p>
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {latestDistribution.map((row) => (
              <div key={row.id} className="cat-progress-item">
                <div className="cat-progress-labels">
                  <span>{row.cat.shortName}</span>
                  <span>{row.count}</span>
                </div>
                <div className="progress-bar-bg" aria-hidden="true">
                  <div className="progress-bar-fill" style={{ width: `${(row.count / maxCount) * 100}%`, backgroundColor: row.cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card analytics-panel" aria-labelledby="trend-title">
          <h2 id="trend-title" className="analytics-title">Últimas notas</h2>
          <p className="analytics-sub">Cada barra es un simulacro terminado. La línea marca 11.</p>
          {recent.length === 0 ? (
            <div className="empty-note">
              Aún no terminas un simulacro. Cuando lo hagas, tu nota aparecerá aquí.
            </div>
          ) : (
            <div className="score-bars" role="img" aria-label={`Últimas ${recent.length} notas: ${recent.map((r) => r.score.toFixed(2)).join(', ')}`}>
              <span className="score-bars-ref" style={{ bottom: `${(11 / 20) * 100}%` }} />
              {recent.map((item, idx) => (
                <div key={idx} className="score-bar-col">
                  <span className="score-bar-val">{item.score.toFixed(1)}</span>
                  <div
                    className="score-bar"
                    style={{
                      height: `${Math.max(4, (item.score / 20) * 100)}%`,
                      background: item.score >= 11 ? 'var(--success)' : 'var(--danger)'
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel-card analytics-panel" aria-labelledby="history-title">
        <h2 id="history-title" className="analytics-title">Historial de simulacros</h2>
        {examHistory.length === 0 ? (
          <div className="empty-note">Aquí verás la fecha, la nota y el tiempo de cada simulacro.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Fecha</th>
                  <th>Aciertos</th>
                  <th>Porcentaje</th>
                  <th>Nota</th>
                  <th>Tiempo</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {[...examHistory].reverse().map((item, idx) => {
                  const isPass = item.score >= 11;
                  const dateStr = new Date(item.date).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
                  return (
                    <tr key={idx}>
                      <td style={{ color: 'var(--text-muted)' }}>{examHistory.length - idx}</td>
                      <td>{dateStr}</td>
                      <td>{item.correctCount} de {item.totalQuestions}</td>
                      <td>{item.percentage}%</td>
                      <td style={{ fontWeight: 600, color: isPass ? 'var(--success)' : 'var(--danger)' }}>{item.score.toFixed(2)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDuration(item.timeSpentSeconds)}</td>
                      <td>
                        <span className={`status-pill ${isPass ? 'is-pass' : 'is-fail'}`}>
                          {isPass ? 'Aprobado' : 'Por debajo de 11'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AnalyticsPage;
