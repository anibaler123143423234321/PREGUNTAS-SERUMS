import React, { useState } from 'react';

export function QuestionMatrix({
  questions,
  currentIndex,
  onSelectQuestion,
  userAnswers,
  flaggedQuestions,
  isReviewMode
}) {
  const [filter, setFilter] = useState('all'); // all | answered | pending | flagged

  const answeredTotal = Object.keys(userAnswers).length;
  const flaggedTotal = Object.keys(flaggedQuestions).length;

  const filters = [
    { id: 'all', label: `Todas (${questions.length})` },
    { id: 'answered', label: `Respondidas (${answeredTotal})` },
    { id: 'pending', label: `Pendientes (${questions.length - answeredTotal})` },
    { id: 'flagged', label: `Marcadas (${flaggedTotal})` }
  ];

  return (
    <aside className="matrix-sidebar" id="question-matrix-sidebar" aria-labelledby="matrix-title">
      <div className="matrix-header">
        <h3 id="matrix-title">Preguntas</h3>
        <span>{answeredTotal} de {questions.length}</span>
      </div>

      <div className="matrix-filters">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`matrix-filter-btn ${filter === f.id ? 'active' : ''}`}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="matrix-grid">
        {questions.map((q, idx) => {
          const isAnswered = !!userAnswers[q.id];
          const isFlagged = !!flaggedQuestions[q.id];
          const isCurrent = currentIndex === idx;

          let statusClass = '';
          if (isReviewMode) {
            statusClass = userAnswers[q.id] === q.correctAnswer ? 'correct-rev' : 'incorrect-rev';
          } else if (isAnswered) {
            statusClass = 'answered';
          }
          if (isFlagged) statusClass += ' flagged';
          if (isCurrent) statusClass += ' current';

          const isVisible =
            filter === 'all' ||
            (filter === 'answered' && isAnswered) ||
            (filter === 'pending' && !isAnswered) ||
            (filter === 'flagged' && isFlagged);

          return (
            <button
              key={q.id}
              id={`matrix-item-${idx + 1}`}
              type="button"
              className={`matrix-item ${statusClass}`}
              style={{ opacity: isVisible ? 1 : 0.22 }}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => onSelectQuestion(idx)}
              title={`Pregunta ${idx + 1}${isFlagged ? ' · marcada' : ''}${isAnswered ? ' · respondida' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="matrix-legend" aria-hidden="true">
        {isReviewMode ? (
          <>
            <span><i style={{ background: 'var(--success-bg)', border: '1px solid var(--success-border)' }} />Correcta</span>
            <span><i style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)' }} />Incorrecta o en blanco</span>
          </>
        ) : (
          <>
            <span><i style={{ background: 'var(--primary-soft)' }} />Respondida</span>
            <span><i style={{ background: 'var(--bg-app)', border: '1px solid var(--border-medium)' }} />Pendiente</span>
          </>
        )}
        <span><i style={{ background: 'var(--flagged)', borderRadius: '50%', width: '8px', height: '8px' }} />Marcada</span>
      </div>
    </aside>
  );
}
