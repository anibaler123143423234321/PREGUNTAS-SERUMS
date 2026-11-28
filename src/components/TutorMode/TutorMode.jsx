import React, { useState, useMemo } from 'react';
import { CATEGORIES, EXAM_YEARS } from '../../data/categories';
import { QuestionCard } from '../ExamSimulator/QuestionCard';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

export function TutorMode({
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

  // Filtrar preguntas segun la especialidad seleccionada
  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'all') return allQuestions;
    return allQuestions.filter((q) => q.category === selectedCategory);
  }, [allQuestions, selectedCategory]);

  // Reiniciar indice cuando cambia la categoria
  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setCurrentIndex(0);
  };

  const handleSelectOption = (letter) => {
    const currentQ = filteredQuestions[currentIndex];
    // Con la clave a la vista, la primera respuesta queda fija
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

  return (
    <div className="tutor-mode-view" id="tutor-mode-view">
      <header className="page-head">
        <div>
          <span className="eyebrow">Modo tutor</span>
          <h1 className="page-title">Pregunta a pregunta, con la clave al instante</h1>
        </div>
        {answeredHere > 0 && (
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-main)' }}>{correctHere} de {answeredHere}</strong> correctas en esta sesión
          </p>
        )}
      </header>

      <div className="tutor-filter-bar">
        {onSelectYear && (
          <div className="filter-row" role="radiogroup" aria-label="Examen">
            <span className="filter-row-label">Examen</span>
            {EXAM_YEARS.filter((y) => !y.isCloud).map((y) => {
              const isSelected = selectedYear === y.id;
              return (
                <button
                  key={y.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`chip ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    setCurrentIndex(0);
                    onSelectYear(y.id);
                  }}
                >
                  {y.short || y.name}
                  {y.latest && <span className="chip-tag">Último</span>}
                </button>
              );
            })}
          </div>
        )}

        <div className="filter-row" role="radiogroup" aria-label="Área del temario">
          <span className="filter-row-label">Área</span>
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
                className={`chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.shortName}
                <span className="chip-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {currentQ ? (
        <div className="tutor-card-wrap">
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
        </div>
      ) : (
        <div className="panel-card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
          No hay preguntas de esta área en el examen elegido.
        </div>
      )}
    </div>
  );
}
