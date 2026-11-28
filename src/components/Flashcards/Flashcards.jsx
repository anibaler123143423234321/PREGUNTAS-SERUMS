import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { RotateCcw, Shuffle, Sparkles, CheckCircle2, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { CATEGORIES, EXAM_YEARS } from '../../data/categories';

const TRIVIAL_EXPLANATION = /^La respuesta correcta es la opción [A-D]\b/;
const EMPTY_STATS = { easy: 0, medium: 0, hard: 0 };

export function Flashcards({ questions, selectedYear, onSelectYear }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [masteryStats, setMasteryStats] = useState(EMPTY_STATS);
  const [isFinished, setIsFinished] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { all: questions.length };
    questions.forEach((q) => { counts[q.category] = (counts[q.category] || 0) + 1; });
    return counts;
  }, [questions]);

  // Mazo filtrado por área y, si se pidió, barajado
  const deck = useMemo(() => {
    let list = selectedCategory === 'all'
      ? [...questions]
      : questions.filter((q) => q.category === selectedCategory);

    if (shuffledSeed > 0) {
      list = [...list].sort(() => Math.random() - 0.5);
    }
    return list;
  }, [questions, selectedCategory, shuffledSeed]);

  const restartDeck = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFinished(false);
  }, []);

  // Si cambia el examen, el mazo vuelve a empezar
  useEffect(() => {
    restartDeck();
    setMasteryStats(EMPTY_STATS);
  }, [questions, restartDeck]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleShuffle = () => {
    setShuffledSeed((prev) => prev + 1);
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleResetProgress = () => {
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleRate = useCallback((level) => {
    setMasteryStats((prev) => ({ ...prev, [level]: prev[level] + 1 }));
    setIsFlipped(false);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  }, [currentIndex, deck.length]);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, deck.length - 1)));
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  // Atajos de teclado: Espacio voltea, flechas mueven, 1-3 califican
  useEffect(() => {
    if (isFinished) return undefined;
    const handleKeyDown = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      if (document.querySelector('.modal-backdrop, .modal-overlay')) return;
      // Un botón de esta vista conserva Espacio/Enter; desde la barra de módulos, Espacio voltea la tarjeta
      const onControl = (tag === 'BUTTON' || tag === 'A') && Boolean(e.target.closest('#flashcards-view'));

      if ((e.key === ' ' || e.key === 'Enter') && !onControl) {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (isFlipped) {
        if (e.key === '1') handleRate('hard');
        if (e.key === '2') handleRate('medium');
        if (e.key === '3') handleRate('easy');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, isFinished, handleNext, handlePrev, handleRate]);

  const currentQ = deck[currentIndex];
  const totalRated = masteryStats.easy + masteryStats.medium + masteryStats.hard;
  const progressPct = deck.length > 0 ? Math.round(((currentIndex + 1) / deck.length) * 100) : 0;

  const filters = (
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
                onClick={() => onSelectYear(y.id)}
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
              id={`flashcard-cat-${cat.id}`}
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
  );

  const pageHead = (
    <header className="page-head">
      <div>
        <span className="eyebrow">Flashcards</span>
        <h1 className="page-title">Repaso rápido: el caso y su clave</h1>
      </div>
    </header>
  );

  if (!currentQ) {
    return (
      <div className="flashcards-view" id="flashcards-view">
        {pageHead}
        {filters}
        <div className="empty-state">
          <span className="empty-state-icon"><Layers size={26} /></span>
          <p className="empty-state-title">No hay tarjetas en este mazo.</p>
          <p className="empty-state-body">Elige otra área o vuelve a todas las preguntas del examen.</p>
          {selectedCategory !== 'all' && (
            <button type="button" className="btn-secondary" onClick={() => handleCategoryChange('all')}>
              Ver todas las áreas
            </button>
          )}
        </div>
      </div>
    );
  }

  const category = CATEGORIES[currentQ.category] || CATEGORIES.all;
  const correctOptionText = currentQ.options[currentQ.correctAnswer] || '';
  const isOfficial = !currentQ.whyThisQuestion && !String(currentQ.id).startsWith('ai-gen') && !!currentQ.year;
  const explanation = currentQ.explanation && !TRIVIAL_EXPLANATION.test(currentQ.explanation.trim())
    ? currentQ.explanation
    : '';
  const pearl = currentQ.pearl || explanation;

  return (
    <div className="flashcards-view" id="flashcards-view">
      {pageHead}
      {filters}

      <div className="flash-stage">
        {isFinished ? (
          <section className="panel-card flash-summary" aria-labelledby="flash-summary-title">
            <span className="eyebrow">Mazo terminado</span>
            <h2 id="flash-summary-title" className="flash-summary-title">
              Repasaste {totalRated} {totalRated === 1 ? 'tarjeta' : 'tarjetas'}.
            </h2>
            <div className="flash-summary-grid">
              <div className="stat-box">
                <div className="stat-box-val" style={{ color: 'var(--success)' }}>{masteryStats.easy}</div>
                <div className="stat-box-lbl">Dominadas</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-val" style={{ color: 'var(--warning)' }}>{masteryStats.medium}</div>
                <div className="stat-box-lbl">Dudosas</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-val" style={{ color: 'var(--danger)' }}>{masteryStats.hard}</div>
                <div className="stat-box-lbl">Difíciles</div>
              </div>
            </div>
            <p className="flash-summary-note">
              {masteryStats.hard + masteryStats.medium > 0
                ? 'Las difíciles y dudosas conviene verlas de nuevo en el modo tutor, con la explicación completa.'
                : 'Las dominaste todas. Prueba con otra área o con el simulacro cronometrado.'}
            </p>
            <div className="btn-row-inline" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn-primary" onClick={handleShuffle}>
                <Shuffle size={16} />
                <span>Mezclar y repetir</span>
              </button>
              <button type="button" className="btn-secondary" onClick={handleResetProgress}>
                <RotateCcw size={16} />
                <span>Empezar desde la primera</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            <div className="flash-toolbar">
              <div className="flash-progress">
                <span className="flash-count">Tarjeta {currentIndex + 1} de {deck.length}</span>
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              <div className="flash-tally" aria-label="Calificación de esta sesión">
                <span className="flash-tally-item is-easy">Dominadas <strong>{masteryStats.easy}</strong></span>
                <span className="flash-tally-item is-medium">Dudosas <strong>{masteryStats.medium}</strong></span>
                <span className="flash-tally-item is-hard">Difíciles <strong>{masteryStats.hard}</strong></span>
              </div>

              <div className="flash-tools">
                <button id="btn-shuffle-flashcards" type="button" className="action-btn" onClick={handleShuffle}>
                  <Shuffle size={15} />
                  <span>Mezclar</span>
                </button>
                <button
                  type="button"
                  className="action-btn"
                  onClick={handleResetProgress}
                  aria-label="Volver a la primera tarjeta"
                  title="Volver a la primera tarjeta"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            <div
              className="flashcard-3d-scene"
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsFlipped((prev) => !prev);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={isFlipped ? 'Ocultar la clave' : 'Mostrar la clave'}
            >
              <div className={`flashcard-3d-card ${isFlipped ? 'is-flipped' : ''}`}>
                <div className="flashcard-face flashcard-front" aria-hidden={isFlipped}>
                  <div className="flashcard-top-row">
                    <span
                      className="category-tag"
                      style={{
                        backgroundColor: category.bgColor,
                        color: category.color,
                        border: `1px solid ${category.borderColor}`
                      }}
                    >
                      {category.shortName}
                    </span>
                    <span className="flashcard-source">
                      {isOfficial ? `SERUMS ${currentQ.year}${currentQ.page ? ` · pág. ${currentQ.page}` : ''}` : 'Generada con IA'}
                    </span>
                  </div>

                  <p className="flashcard-question-text">{currentQ.question}</p>

                  <p className="flashcard-hint-pill">
                    Toca la tarjeta o pulsa <kbd>Espacio</kbd> para ver la clave
                  </p>
                </div>

                <div className="flashcard-face flashcard-back" aria-hidden={!isFlipped}>
                  <div className="flashcard-top-row">
                    <span className="flashcard-correct-badge">
                      <CheckCircle2 size={15} />
                      <span>Clave {currentQ.correctAnswer}</span>
                    </span>
                    <span className="flashcard-source">{category.shortName}</span>
                  </div>

                  <p className="flashcard-back-stem">{currentQ.question}</p>

                  <div className="flashcard-answer-box">
                    <strong>{currentQ.correctAnswer}.</strong> {correctOptionText}
                  </div>

                  {pearl && (
                    <div className="flashcard-pearl-box">
                      <div className="feedback-title" style={{ color: 'var(--warning)', marginBottom: '0.3rem' }}>
                        <Sparkles size={15} />
                        <span>Perla para el examen</span>
                      </div>
                      <p className="feedback-body">{pearl}</p>
                    </div>
                  )}

                  <p className="flashcard-hint-pill">
                    ¿Qué tan bien la sabías? <kbd>1</kbd> Difícil · <kbd>2</kbd> Dudosa · <kbd>3</kbd> Dominada
                  </p>
                </div>
              </div>
            </div>

            <div className="flash-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={18} />
                <span className="hide-on-mobile">Anterior</span>
              </button>

              {isFlipped ? (
                <div className="flash-rate" role="group" aria-label="¿Qué tan bien la sabías?">
                  <button id="btn-rate-hard" type="button" className="rate-btn is-hard" onClick={() => handleRate('hard')}>
                    Difícil
                  </button>
                  <button id="btn-rate-medium" type="button" className="rate-btn is-medium" onClick={() => handleRate('medium')}>
                    Dudosa
                  </button>
                  <button id="btn-rate-easy" type="button" className="rate-btn is-easy" onClick={() => handleRate('easy')}>
                    Dominada
                  </button>
                </div>
              ) : (
                <button type="button" className="btn-primary flash-reveal" onClick={() => setIsFlipped(true)}>
                  Ver la clave
                </button>
              )}

              <button
                type="button"
                className="btn-secondary"
                onClick={handleNext}
                disabled={currentIndex === deck.length - 1}
              >
                <span className="hide-on-mobile">Siguiente</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
