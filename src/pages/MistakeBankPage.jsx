import React, { useState } from 'react';
import { AlertTriangle, Bookmark, Trash2, Play, CheckCircle2, ArrowLeft } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { QuestionCard } from '../components/ExamSimulator/QuestionCard';

export function MistakeBankPage({
  mistakes,
  onClearMistakes,
  onRemoveMistake,
  savedQuestions,
  onToggleSave,
  fontSize
}) {
  const [activeSubTab, setActiveSubTab] = useState('mistakes'); // 'mistakes' (errores) | 'saved' (guardadas)
  const [practiceMode, setPracticeMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});

  const savedList = Object.values(savedQuestions);
  const currentList = activeSubTab === 'mistakes' ? mistakes : savedList;

  const handleStartPractice = (startAt = 0) => {
    if (currentList.length > 0) {
      setPracticeMode(true);
      setCurrentIndex(Math.min(Math.max(0, startAt), currentList.length - 1));
      setUserAnswers({});
    }
  };

  const handleSelectOption = (letter) => {
    const currentQ = currentList[currentIndex];
    if (!currentQ || userAnswers[currentQ.id]) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: letter
    }));
  };

  if (practiceMode && currentList.length > 0) {
    const currentQ = currentList[currentIndex];
    const isSaved = currentQ ? !!savedQuestions[currentQ.id] : false;
    const selectedOption = currentQ ? userAnswers[currentQ.id] : null;

    return (
      <div className="tutor-card-wrap">
        <header className="page-head">
          <div>
            <span className="eyebrow">{activeSubTab === 'mistakes' ? 'Repaso de errores' : 'Repaso de guardadas'}</span>
            <h1 className="page-title">
              {currentList.length === 1 ? 'Una pregunta por repasar' : `${currentList.length} preguntas por repasar`}
            </h1>
          </div>
          <button type="button" className="btn-secondary" onClick={() => setPracticeMode(false)}>
            <ArrowLeft size={16} />
            <span>Volver a la lista</span>
          </button>
        </header>

        {currentQ && (
          <QuestionCard
            question={currentQ}
            currentIndex={currentIndex}
            totalQuestions={currentList.length}
            selectedOption={selectedOption}
            onSelectOption={handleSelectOption}
            onNext={() => currentIndex < currentList.length - 1 && setCurrentIndex(currentIndex + 1)}
            onPrev={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
            isFlagged={false}
            onToggleFlag={() => {}}
            isSaved={isSaved}
            onToggleSave={() => onToggleSave(currentQ)}
            fontSize={fontSize}
            showInstantFeedback={true}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mistake-bank-view" id="mistake-bank-view">
      <header className="page-head">
        <div>
          <span className="eyebrow">Banco de errores</span>
          <h1 className="page-title">Tus errores y preguntas guardadas</h1>
        </div>
        <div className="btn-row-inline">
          {currentList.length > 0 && (
            <button id="btn-practice-mistakes" type="button" className="btn-primary" onClick={() => handleStartPractice(0)}>
              <Play size={16} />
              <span>Repasar {currentList.length === 1 ? 'esta pregunta' : `estas ${currentList.length} preguntas`}</span>
            </button>
          )}
          {activeSubTab === 'mistakes' && mistakes.length > 0 && (
            <button
              id="btn-clear-mistakes"
              type="button"
              className="btn-secondary"
              style={{ color: 'var(--danger)' }}
              onClick={() => {
                if (window.confirm(`¿Borrar tus ${mistakes.length} errores guardados? No se puede deshacer.`)) {
                  onClearMistakes();
                }
              }}
            >
              <Trash2 size={16} />
              <span>Vaciar errores</span>
            </button>
          )}
        </div>
      </header>

      <div className="filter-row" role="tablist" aria-label="Listas" style={{ marginBottom: '1.25rem' }}>
        <button
          id="subtab-mistakes"
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'mistakes'}
          className={`chip ${activeSubTab === 'mistakes' ? 'is-active' : ''}`}
          onClick={() => setActiveSubTab('mistakes')}
        >
          <AlertTriangle size={15} />
          <span>Errores ({mistakes.length})</span>
        </button>
        <button
          id="subtab-saved"
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'saved'}
          className={`chip ${activeSubTab === 'saved' ? 'is-active' : ''}`}
          onClick={() => setActiveSubTab('saved')}
        >
          <Bookmark size={15} />
          <span>Guardadas ({savedList.length})</span>
        </button>
      </div>

      {currentList.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">
            {activeSubTab === 'mistakes' ? <CheckCircle2 size={26} color="var(--success)" /> : <Bookmark size={26} />}
          </span>
          <p className="empty-state-title">
            {activeSubTab === 'mistakes' ? 'No tienes errores guardados.' : 'Aún no guardas preguntas.'}
          </p>
          <p className="empty-state-body">
            {activeSubTab === 'mistakes'
              ? 'Cuando falles una pregunta en el simulacro o en el modo tutor, aparecerá aquí para repasarla.'
              : 'Pulsa el marcador de cualquier pregunta para guardarla aquí.'}
          </p>
        </div>
      ) : (
        <div className="result-list">
          {currentList.map((q, idx) => {
            const cat = CATEGORIES[q.category] || CATEGORIES.all;
            const isOfficial = !q.whyThisQuestion && !String(q.id).startsWith('ai-gen') && !!q.year;
            return (
              <div
                key={q.id}
                className="result-card"
                role="button"
                tabIndex={0}
                aria-label={`Repasar desde esta pregunta: ${q.question.slice(0, 80)}`}
                onClick={() => handleStartPractice(idx)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleStartPractice(idx);
                  }
                }}
              >
                <div className="result-card-main">
                  <div className="result-card-meta">
                    <span
                      className="category-tag"
                      style={{
                        backgroundColor: cat.bgColor,
                        color: cat.color,
                        border: `1px solid ${cat.borderColor}`
                      }}
                    >
                      {cat.shortName}
                    </span>
                    <span>{isOfficial ? `SERUMS ${q.year} · pregunta ${q.number}` : 'Generada con IA'}</span>
                  </div>
                  <p className="result-card-question">{q.question}</p>
                  <p className="result-card-key">
                    Clave {q.correctAnswer}: {q.options[q.correctAnswer]}
                  </p>
                </div>

                <div className="result-card-tools" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  {activeSubTab === 'mistakes' ? (
                    <button
                      type="button"
                      className="tool-icon-btn"
                      onClick={() => onRemoveMistake(q.id)}
                      aria-label="Quitar de la lista de errores"
                      title="Quitar de la lista de errores"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="tool-icon-btn saved"
                      onClick={() => onToggleSave(q)}
                      aria-pressed="true"
                      aria-label="Quitar de guardadas"
                      title="Quitar de guardadas"
                    >
                      <Bookmark size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MistakeBankPage;
