import React, { useState, useMemo } from 'react';
import { CATEGORIES, EXAM_YEARS } from '../data/categories';
import { QuestionCard } from '../components/ExamSimulator/QuestionCard';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export function TutorPage({
  allQuestions,
  savedQuestions,
  onToggleSave,
  onRecordMistakes,
  fontSize,
  selectedYear,
  onSelectYear
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});

  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'all') return allQuestions;
    return allQuestions.filter((q) => q.category === selectedCategory);
  }, [allQuestions, selectedCategory]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setCurrentIndex(0);
  };

  const handleSelectOption = (letter) => {
    const currentQ = filteredQuestions[currentIndex];
    if (!currentQ || userAnswers[currentQ.id] || !currentQ.options[letter]) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: letter
    }));

    if (letter !== currentQ.correctAnswer && onRecordMistakes) {
      onRecordMistakes([{
        ...currentQ,
        userAnswer: letter
      }]);
    }
  };

  const handleToggleFlag = () => {
    const currentQ = filteredQuestions[currentIndex];
    if (!currentQ) return;
    setFlaggedQuestions((prev) => {
      const next = { ...prev };
      if (next[currentQ.id]) delete next[currentQ.id];
      else next[currentQ.id] = true;
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  useKeyboardShortcuts({
    onSelectOption: handleSelectOption,
    onNext: handleNext,
    onPrev: handlePrev,
    onFlag: handleToggleFlag,
    isEnabled: filteredQuestions.length > 0
  });

  const currentQ = filteredQuestions[currentIndex];
  const isFlagged = currentQ ? !!flaggedQuestions[currentQ.id] : false;
  const isSaved = currentQ ? !!savedQuestions[currentQ.id] : false;
  const selectedOption = currentQ ? userAnswers[currentQ.id] : null;

  const categoryCounts = useMemo(() => {
    const counts = { all: allQuestions.length };
    allQuestions.forEach((q) => { counts[q.category] = (counts[q.category] || 0) + 1; });
    return counts;
  }, [allQuestions]);

  const answeredHere = filteredQuestions.filter((q) => userAnswers[q.id]).length;
  const correctHere = filteredQuestions.filter((q) => userAnswers[q.id] && userAnswers[q.id] === q.correctAnswer).length;
  const accuracyPct = answeredHere > 0 ? Math.round((correctHere / answeredHere) * 100) : 0;
  const progressPct = filteredQuestions.length > 0 ? Math.round(((currentIndex + 1) / filteredQuestions.length) * 100) : 0;

  return (
    <div className="ws-split tutor-mode-view" id="tutor-mode-view">
      <aside className="ws-rail" aria-label="Controles del modo tutor">
        <div className="ws-rail-head">
          <div className="ws-rail-title-row">
            <span className="ws-kicker">Modo tutor</span>
            <span className="ws-mono-pill">{filteredQuestions.length} preg.</span>
          </div>
          <h1 className="ws-rail-title">Clave al instante</h1>
          <div className="ws-session-strip">
            <div className="ws-session-nums">
              <span>Avance <strong>{filteredQuestions.length ? currentIndex + 1 : 0}/{filteredQuestions.length}</strong></span>
              <span>
                {answeredHere > 0 ? (
                  <>Aciertos <strong>{correctHere}/{answeredHere} ({accuracyPct}%)</strong></>
                ) : (
                  <>Sin responder aún</>
                )}
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <div className="ws-rail-scroll">
          {onSelectYear && (
            <section className="ws-rail-section" aria-label="Examen">
              <span className="ws-rail-label">Examen oficial</span>
              <div className="ws-seg-grid" role="radiogroup" aria-label="Examen">
                {EXAM_YEARS.filter((y) => !y.isCloud).map((y) => {
                  const isSelected = selectedYear === y.id;
                  return (
                    <button
                      key={y.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`ws-seg-btn ${isSelected ? 'is-active' : ''}`}
                      onClick={() => {
                        setCurrentIndex(0);
                        onSelectYear(y.id);
                      }}
                    >
                      <span>{y.short || y.name}</span>
                      {y.latest && <span className="ws-seg-dot" title="Último examen" />}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="ws-rail-section" aria-label="Área del temario">
            <span className="ws-rail-label">Área clínica</span>
            <div className="ws-cat-list" role="radiogroup" aria-label="Área del temario">
              {Object.values(CATEGORIES).map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const count = categoryCounts[cat.id] || 0;
                if (cat.id !== 'all' && count === 0) return null;
                return (
                  <button
                    key={cat.id}
                    id={`cat-pill-${cat.id}`}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`ws-cat-item ${isSelected ? 'is-active' : ''}`}
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    <span className="ws-cat-dot" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                    <span className="ws-cat-name">{cat.shortName}</span>
                    <span className="ws-cat-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </aside>

      <section className="ws-stage" aria-label="Pregunta en estudio">
        {currentQ ? (
          <QuestionCard
            question={currentQ}
            currentIndex={currentIndex}
            totalQuestions={filteredQuestions.length}
            selectedOption={selectedOption}
            onSelectOption={handleSelectOption}
            onNext={handleNext}
            onPrev={handlePrev}
            isFlagged={isFlagged}
            onToggleFlag={handleToggleFlag}
            isSaved={isSaved}
            onToggleSave={() => onToggleSave(currentQ)}
            fontSize={fontSize}
            showInstantFeedback={true}
          />
        ) : (
          <div className="panel-card ws-empty-card">
            No hay preguntas de esta área en el examen elegido.
          </div>
        )}
      </section>
    </div>
  );
}

export default TutorPage;
