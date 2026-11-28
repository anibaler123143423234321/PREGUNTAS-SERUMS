import React from 'react';
import { Clock, Pause, Play, Flag, CheckCircle2, RefreshCw } from 'lucide-react';

export function ExamHeader({
  formatTime,
  secondsLeft,
  isPaused,
  onTogglePause,
  answeredCount,
  flaggedCount,
  totalQuestions,
  onFinishExam,
  isReviewMode,
  onRestartExam
}) {
  const isTimeWarning = secondsLeft <= 900 && secondsLeft > 300; // menos de 15 min
  const isTimeDanger = secondsLeft <= 300; // menos de 5 min

  let timerClass = 'timer-box';
  if (isTimeDanger) timerClass += ' danger';
  else if (isTimeWarning) timerClass += ' warning';

  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <div className="exam-top-bar" id="exam-top-bar">
      <div className="exam-top-left">
        {!isReviewMode ? (
          <>
            <div className={timerClass} title="Tiempo restante" role="timer" aria-live="off">
              <Clock size={18} />
              <span>{isPaused ? 'En pausa' : formatTime()}</span>
            </div>
            <button
              id="btn-pause-exam"
              type="button"
              className="action-btn"
              onClick={onTogglePause}
              aria-label={isPaused ? 'Reanudar el cronómetro' : 'Pausar el cronómetro'}
            >
              {isPaused ? <Play size={16} /> : <Pause size={16} />}
              <span className="hide-on-mobile">{isPaused ? 'Reanudar' : 'Pausar'}</span>
            </button>
          </>
        ) : (
          <div className="timer-box review">
            <CheckCircle2 size={18} />
            <span>Revisión de respuestas</span>
          </div>
        )}
      </div>

      {!isReviewMode && (
        <div className="exam-progress">
          <div className="exam-progress-labels">
            <span>Respondidas</span>
            <strong>{answeredCount} de {totalQuestions}</strong>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      )}

      <div className="exam-metrics">
        <span className="metric-pill">
          <Flag size={16} color="var(--flagged)" />
          <span>Marcadas</span>
          <strong>{flaggedCount}</strong>
        </span>

        {!isReviewMode ? (
          <button id="btn-finish-exam" type="button" className="btn-primary" onClick={onFinishExam}>
            Terminar<span className="hide-on-mobile">&nbsp;y ver nota</span>
          </button>
        ) : (
          <button id="btn-restart-exam" type="button" className="btn-secondary" onClick={onRestartExam}>
            <RefreshCw size={16} />
            <span>Nuevo intento</span>
          </button>
        )}
      </div>
    </div>
  );
}
