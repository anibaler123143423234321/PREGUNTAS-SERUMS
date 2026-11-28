import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Eye, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';

export function ExamResultsModal({
  results,
  onClose,
  onReviewAnswers,
  onRestartExam
}) {
  const isPassed = !!results?.isPassed;

  useEffect(() => {
    if (!isPassed) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.55 },
      colors: ['#2c5877', '#2e7a4e', '#93600f', '#f3f1ec']
    });
  }, [isPassed]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!results) return null;

  const {
    vigesimalGrade,
    percentage,
    correctCount,
    incorrectCount,
    unansweredCount,
    feedback,
    categoryStats
  } = results;

  // Áreas de la más débil a la más fuerte: lo primero que se lee es qué repasar
  const areas = Object.entries(categoryStats)
    .map(([catKey, stats]) => ({
      catKey,
      cat: CATEGORIES[catKey] || { name: catKey, color: 'var(--primary)' },
      stats,
      percent: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
    }))
    .sort((a, b) => a.percent - b.percent);

  return (
    <div className="modal-backdrop" id="results-modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        id="results-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
        onClick={(e) => e.stopPropagation()}
      >
        {onClose && (
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Cerrar resultados"
            style={{ position: 'absolute', top: '1rem', right: '1rem' }}
          >
            <X size={18} />
          </button>
        )}

        <span className="eyebrow">Resultado del simulacro</span>

        <div className="score-display-card">
          <div className="score-vigesimal">
            {vigesimalGrade.toFixed(2)}
            <small> / 20</small>
          </div>
          <div>
            <span
              className="score-badge"
              style={{
                backgroundColor: isPassed ? 'var(--success-bg)' : 'var(--danger-bg)',
                color: isPassed ? 'var(--success)' : 'var(--danger)',
                border: `1px solid ${isPassed ? 'var(--success-border)' : 'var(--danger-border)'}`
              }}
            >
              {feedback.badge}
            </span>
            <h2 id="results-title" style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>{feedback.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '46ch' }}>
              {feedback.message}
            </p>
          </div>
        </div>

        <div className="stats-breakdown-grid">
          <div className="stat-box">
            <div className="stat-box-val" style={{ color: 'var(--success)' }}>{correctCount}</div>
            <div className="stat-box-lbl">Aciertos · {percentage}%</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-val" style={{ color: 'var(--danger)' }}>{incorrectCount}</div>
            <div className="stat-box-lbl">Errores</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-val" style={{ color: 'var(--text-muted)' }}>{unansweredCount}</div>
            <div className="stat-box-lbl">En blanco</div>
          </div>
        </div>

        <section style={{ marginBottom: '1.75rem' }} aria-labelledby="areas-title">
          <h3 id="areas-title" style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>Aciertos por área</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            De la más débil a la más fuerte.
          </p>
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {areas.map(({ catKey, cat, stats, percent }) => (
              <div key={catKey} className="cat-progress-item">
                <div className="cat-progress-labels">
                  <span style={{ color: 'var(--text-main)' }}>{cat.name}</span>
                  <span style={{ color: 'var(--text-main)' }}>
                    {stats.correct} de {stats.total} · {percent}%
                  </span>
                </div>
                <div className="progress-bar-bg" aria-hidden="true">
                  <div className="progress-bar-fill" style={{ width: `${percent}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="modal-actions">
          <button id="btn-modal-restart" type="button" className="btn-secondary" onClick={onRestartExam}>
            <RotateCcw size={16} />
            <span>Repetir el simulacro</span>
          </button>
          <button id="btn-modal-review" type="button" className="btn-primary" onClick={onReviewAnswers}>
            <Eye size={16} />
            <span>Revisar respuestas</span>
          </button>
        </div>
      </div>
    </div>
  );
}
