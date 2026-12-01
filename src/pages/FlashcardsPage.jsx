import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCcw, Shuffle, Sparkles, CheckCircle2, ChevronLeft, ChevronRight,
  Layers, BookOpen, ExternalLink, Trash2, LoaderCircle
} from 'lucide-react';
import { CATEGORIES, EXAM_YEARS } from '../data/categories';
import { ALL_TOPIC_SUGGESTIONS } from '../data/normasClave';
import { getReferenceSources } from '../data/referenceSources';
import { generateSingleQuestion, getAiActivity, subscribeAiActivity } from '../services/aiService';
import { useCareer } from '../context/CareerContext';
import { ExplanationContent } from '../components/Common/ExplanationContent';

const TRIVIAL_EXPLANATION = /^La respuesta correcta es la opción [A-D]\b/;
const EMPTY_STATS = { easy: 0, medium: 0, hard: 0 };
const AI_FLASHCARDS_KEY = 'serums_ai_flashcards_v1';
const OFFICIAL_EXAM_PDFS = {
  '2026-II': 'https://cdn.www.gob.pe/uploads/document/file/10466647/8489155-medicina.pdf?v=1787003101'
};

function readAiFlashcards() {
  try {
    const saved = JSON.parse(localStorage.getItem(AI_FLASHCARDS_KEY) || '[]');
    return Array.isArray(saved)
      ? saved.filter((card) => card?.id && card?.question && card?.options && card?.correctAnswer)
      : [];
  } catch {
    return [];
  }
}

export function FlashcardsPage({ questions, selectedYear, onSelectYear }) {
  const career = useCareer();
  const isMedicine = career.id === 'medicina';
  const [deckMode, setDeckMode] = useState('official');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledSeed, setShuffledSeed] = useState(0);
  const [masteryStats, setMasteryStats] = useState(EMPTY_STATS);
  const [isFinished, setIsFinished] = useState(false);
  const [aiCards, setAiCards] = useState(readAiFlashcards);
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const [aiActivity, setAiActivity] = useState(getAiActivity);
  useEffect(() => subscribeAiActivity(setAiActivity), []);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (aiActivity.nextSlotAt <= Date.now()) return undefined;
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= aiActivity.nextSlotAt) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [aiActivity.nextSlotAt]);
  const cooldownLeft = aiActivity.inFlight ? 0 : Math.max(0, Math.ceil((aiActivity.nextSlotAt - now) / 1000));

  useEffect(() => {
    try {
      localStorage.setItem(AI_FLASHCARDS_KEY, JSON.stringify(aiCards.slice(-100)));
    } catch {
      setGenerationError('No se pudieron guardar tus tarjetas en este dispositivo.');
    }
  }, [aiCards]);

  const careerAiCards = useMemo(
    () => aiCards.filter((card) => (card.career || 'medicina') === career.id),
    [aiCards, career.id]
  );
  const activeQuestions = deckMode === 'official' ? questions : careerAiCards;
  const categoryCounts = useMemo(() => {
    const counts = { all: activeQuestions.length };
    activeQuestions.forEach((question) => {
      counts[question.category] = (counts[question.category] || 0) + 1;
    });
    return counts;
  }, [activeQuestions]);

  const deck = useMemo(() => {
    let list = selectedCategory === 'all'
      ? [...activeQuestions]
      : activeQuestions.filter((question) => question.category === selectedCategory);

    if (shuffledSeed > 0) list = [...list].sort(() => Math.random() - 0.5);
    return list;
  }, [activeQuestions, selectedCategory, shuffledSeed]);

  const restartDeck = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFinished(false);
  }, []);

  useEffect(() => {
    restartDeck();
    setMasteryStats(EMPTY_STATS);
  }, [questions, selectedYear, restartDeck]);

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleModeChange = (mode) => {
    setDeckMode(mode);
    setSelectedCategory('all');
    setShuffledSeed(0);
    setMasteryStats(EMPTY_STATS);
    setGenerationError('');
    restartDeck();
  };

  const handleShuffle = () => {
    setShuffledSeed((previous) => previous + 1);
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleResetProgress = () => {
    setMasteryStats(EMPTY_STATS);
    restartDeck();
  };

  const handleRate = useCallback((level) => {
    setMasteryStats((previous) => ({ ...previous, [level]: previous[level] + 1 }));
    setIsFlipped(false);
    if (currentIndex < deck.length - 1) {
      setCurrentIndex((previous) => previous + 1);
    } else {
      setIsFinished(true);
    }
  }, [currentIndex, deck.length]);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((previous) => Math.min(previous + 1, Math.max(0, deck.length - 1)));
  }, [deck.length]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((previous) => Math.max(previous - 1, 0));
  }, []);

  const handleGenerateCard = async (event) => {
    event.preventDefault();
    setIsGenerating(true);
    setGenerationError('');
    try {
      const generated = await generateSingleQuestion({
        category: selectedCategory,
        difficulty: 'standard',
        topic: aiTopic.trim(),
        careerId: career.id
      });
      const nextCard = {
        ...generated,
        category: selectedCategory === 'all' ? generated.category : selectedCategory,
        id: generated.id || `ai-gen-${Date.now()}`
      };
      const nextIndex = selectedCategory === 'all'
        ? careerAiCards.length
        : careerAiCards.filter((card) => card.category === selectedCategory).length;
      setDeckMode('ai');
      setAiCards((previous) => [...previous, nextCard].slice(-100));
      setShuffledSeed(0);
      setCurrentIndex(Math.min(nextIndex, 99));
      setMasteryStats(EMPTY_STATS);
      setIsFlipped(false);
      setIsFinished(false);
    } catch (error) {
      setGenerationError(error?.message || 'No se pudo generar la tarjeta. Inténtalo de nuevo.');
    } finally {
      setIsGenerating(false);
    }
  };

  const currentQ = deck[currentIndex];

  const handleDeleteCurrentCard = () => {
    if (!currentQ || deckMode !== 'ai') return;
    setAiCards((previous) => previous.filter((card) => card.id !== currentQ.id));
    setIsFlipped(false);
    setIsFinished(false);
    setCurrentIndex((previous) => Math.max(0, Math.min(previous, deck.length - 2)));
  };

  useEffect(() => {
    if (isFinished) return undefined;
    const handleKeyDown = (event) => {
      const tag = event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target.isContentEditable) return;
      if (document.querySelector('.modal-backdrop, .modal-overlay')) return;
      const onControl = (tag === 'BUTTON' || tag === 'A') && Boolean(event.target.closest('#flashcards-view'));

      if ((event.key === ' ' || event.key === 'Enter') && !onControl) {
        event.preventDefault();
        setIsFlipped((previous) => !previous);
      } else if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (isFlipped) {
        if (event.key === '1') handleRate('hard');
        if (event.key === '2') handleRate('medium');
        if (event.key === '3') handleRate('easy');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, isFinished, handleNext, handlePrev, handleRate]);

  const totalRated = masteryStats.easy + masteryStats.medium + masteryStats.hard;
  const progressPct = deck.length > 0 ? Math.round(((currentIndex + 1) / deck.length) * 100) : 0;
  const topicSuggestions = isMedicine ? ALL_TOPIC_SUGGESTIONS : career.topics;

  const rail = (
    <aside className="ws-rail flash-rail" aria-label="Mazo de flashcards">
      <div className="ws-rail-head">
        <div className="ws-rail-title-row">
          <span className="ws-kicker">Repaso activo</span>
          <span className="ws-mono-pill">{deck.length} tarj.</span>
        </div>
        <h1 className="ws-rail-title">Flashcards</h1>

        <div className="flash-mode-switch" role="tablist" aria-label="Origen de las tarjetas">
          <button
            type="button"
            role="tab"
            aria-selected={deckMode === 'official'}
            className={deckMode === 'official' ? 'is-active' : ''}
            onClick={() => handleModeChange('official')}
          >
            <BookOpen size={14} /><span>Oficial</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={deckMode === 'ai'}
            className={deckMode === 'ai' ? 'is-active' : ''}
            onClick={() => handleModeChange('ai')}
          >
            <Sparkles size={14} /><span>IA</span><small>{careerAiCards.length}</small>
          </button>
        </div>
      </div>

      <div className="ws-rail-scroll">
        {deckMode === 'official' ? (
          onSelectYear && (
            <section className="ws-rail-section" aria-label="Examen">
              <span className="ws-rail-label">Examen oficial</span>
              <div className="ws-seg-grid" role="radiogroup" aria-label="Examen">
                {EXAM_YEARS.filter((year) => !year.isCloud).map((year) => {
                  const isSelected = selectedYear === year.id;
                  return (
                    <button
                      key={year.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`ws-seg-btn ${isSelected ? 'is-active' : ''}`}
                      onClick={() => onSelectYear(year.id)}
                    >
                      <span>{year.short || year.name}</span>
                      {year.latest && <span className="ws-seg-dot" title="Último examen" />}
                    </button>
                  );
                })}
              </div>
            </section>
          )
        ) : (
          <form className="ws-rail-section flash-ai-form" onSubmit={handleGenerateCard}>
            <label className="ws-rail-label" htmlFor="flash-ai-topic">Crear tarjeta con IA</label>
            <input
              id="flash-ai-topic"
              type="text"
              className="ws-text-input"
              list="flash-ai-suggestions"
              value={aiTopic}
              onChange={(event) => setAiTopic(event.target.value)}
              maxLength={120}
              placeholder="Ej. HTA, DM2 o anemia…"
              disabled={isGenerating}
            />
            <datalist id="flash-ai-suggestions">
              {topicSuggestions.map((item, idx) => (
                <option key={idx} value={item.topic}>{item.label}</option>
              ))}
            </datalist>
            <button type="submit" className="btn-primary ws-rail-cta" disabled={isGenerating}>
              {isGenerating ? <LoaderCircle size={15} className="spin" /> : <Sparkles size={15} />}
              <span>{isGenerating ? (cooldownLeft > 0 ? `En ${cooldownLeft}s…` : 'Generando…') : 'Crear tarjeta IA'}</span>
            </button>
            {generationError && <p className="flash-ai-error" role="alert">{generationError}</p>}
          </form>
        )}

        <section className="ws-rail-section" aria-label="Área del temario">
          <span className="ws-rail-label">Área clínica</span>
          <div className="ws-cat-list" role="radiogroup" aria-label="Área del temario">
            {Object.values(CATEGORIES).map((category) => {
              const count = categoryCounts[category.id] || 0;
              if (deckMode === 'official' && category.id !== 'all' && count === 0) return null;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  id={`flashcard-cat-${category.id}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`ws-cat-item ${isSelected ? 'is-active' : ''}`}
                  onClick={() => handleCategoryChange(category.id)}
                  disabled={isGenerating}
                >
                  <span className="ws-cat-dot" style={{ backgroundColor: category.color }} aria-hidden="true" />
                  <span className="ws-cat-name">{category.shortName}</span>
                  <span className="ws-cat-count">{count}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="ws-rail-footer flash-rail-footer">
        <div className="flash-tally-grid" aria-label="Calificación de esta sesión">
          <div className="flash-tally-cell is-easy"><strong>{masteryStats.easy}</strong><span>Dom.</span></div>
          <div className="flash-tally-cell is-medium"><strong>{masteryStats.medium}</strong><span>Dud.</span></div>
          <div className="flash-tally-cell is-hard"><strong>{masteryStats.hard}</strong><span>Dif.</span></div>
        </div>
        <div className="flash-rail-tools">
          <button id="btn-shuffle-flashcards" type="button" className="action-btn action-btn-sm" onClick={handleShuffle}>
            <Shuffle size={14} /><span>Mezclar</span>
          </button>
          <button type="button" className="action-btn action-btn-sm" onClick={handleResetProgress} aria-label="Reiniciar mazo" title="Reiniciar mazo">
            <RotateCcw size={14} /><span>Reiniciar</span>
          </button>
        </div>
      </div>
    </aside>
  );

  if (!currentQ) {
    return (
      <div className={`ws-split flashcards-view ${deckMode === 'ai' ? 'is-ai-mode' : ''}`} id="flashcards-view">
        {rail}
        <section className="ws-stage flash-stage">
          <div className="flash-empty-state">
            <span className="flash-empty-icon">{deckMode === 'ai' ? <Sparkles size={22} /> : <Layers size={22} />}</span>
            <h2>{deckMode === 'ai' ? 'Tu mazo de IA empieza aquí' : 'No hay tarjetas en este mazo'}</h2>
            <p>{deckMode === 'ai'
              ? 'Elige un área en el panel izquierdo, escribe un tema y crea una tarjeta con clave, fundamento y referencias MINSA verificadas.'
              : 'Prueba otro examen o área para encontrar tarjetas del banco oficial.'}</p>
            {deckMode === 'official' && selectedCategory !== 'all' && (
              <button type="button" className="btn-secondary" onClick={() => handleCategoryChange('all')}>Ver todas las áreas</button>
            )}
          </div>
        </section>
      </div>
    );
  }

  const category = CATEGORIES[currentQ.category] || CATEGORIES.all;
  const correctOptionText = currentQ.options?.[currentQ.correctAnswer] || 'Respuesta no disponible';
  const isOfficial = deckMode === 'official' && Boolean(currentQ.year);
  const explanation = currentQ.explanation && !TRIVIAL_EXPLANATION.test(currentQ.explanation.trim())
    ? currentQ.explanation
    : '';
  const pearl = currentQ.pearl && currentQ.pearl !== explanation ? currentQ.pearl : '';
  const referenceSources = getReferenceSources(currentQ.references, currentQ.referenceSourceIds);
  const retrievedBySource = new Map((currentQ.retrievedSources || []).map((item) => [item.sourceId, item.pages || []]));
  const officialExamCitation = isOfficial
    ? `${currentQ.examType || `Examen oficial SERUMS ${currentQ.year}`} · pregunta ${currentQ.number || currentIndex + 1}${currentQ.page ? ` · página PDF ${currentQ.page}` : ''}`
    : '';
  const officialExamUrl = isOfficial ? OFFICIAL_EXAM_PDFS[currentQ.year] : '';

  return (
    <div className={`ws-split flashcards-view ${deckMode === 'ai' ? 'is-ai-mode' : ''}`} id="flashcards-view">
      {rail}

      <section className="ws-stage flash-stage" aria-label="Tarjeta activa">
        {isFinished ? (
          <section className="panel-card flash-summary" aria-labelledby="flash-summary-title">
            <span className="ws-kicker">Mazo terminado</span>
            <h2 id="flash-summary-title" className="flash-summary-title">
              Repasaste {totalRated} {totalRated === 1 ? 'tarjeta' : 'tarjetas'}.
            </h2>
            <div className="flash-summary-grid">
              <div className="stat-box"><div className="stat-box-val" style={{ color: 'var(--success)' }}>{masteryStats.easy}</div><div className="stat-box-lbl">Dominadas</div></div>
              <div className="stat-box"><div className="stat-box-val" style={{ color: 'var(--warning)' }}>{masteryStats.medium}</div><div className="stat-box-lbl">Dudosas</div></div>
              <div className="stat-box"><div className="stat-box-val" style={{ color: 'var(--danger)' }}>{masteryStats.hard}</div><div className="stat-box-lbl">Difíciles</div></div>
            </div>
            <p className="flash-summary-note">
              {masteryStats.hard + masteryStats.medium > 0
                ? 'Vuelve a revisar las difíciles y dudosas en una nueva ronda.'
                : 'Las dominaste todas. Prueba otra área o mezcla el mazo.'}
            </p>
            <div className="btn-row-inline" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn-primary" onClick={handleShuffle}><Shuffle size={16} /><span>Mezclar y repetir</span></button>
              <button type="button" className="btn-secondary" onClick={handleResetProgress}><RotateCcw size={16} /><span>Empezar de nuevo</span></button>
            </div>
          </section>
        ) : (
          <>
            <div className="flash-toolbar">
              <div className="flash-progress">
                <span className="flash-count">Tarjeta {currentIndex + 1} / {deck.length}</span>
                <div className="progress-track" aria-hidden="true"><div className="progress-fill" style={{ width: `${progressPct}%` }} /></div>
              </div>
              <span className="keyboard-shortcuts-hint">
                <kbd>Espacio</kbd> voltear <kbd>←</kbd><kbd>→</kbd> mover <kbd>1</kbd>–<kbd>3</kbd> calificar
              </span>
              {deckMode === 'ai' && (
                <button type="button" className="action-btn action-btn-sm flash-delete-btn" onClick={handleDeleteCurrentCard} aria-label="Eliminar esta tarjeta" title="Eliminar esta tarjeta">
                  <Trash2 size={14} />
                  <span>Borrar</span>
                </button>
              )}
            </div>

            <div
              className="flashcard-3d-scene"
              onClick={(event) => {
                if (event.target.closest('a, button')) return;
                setIsFlipped((previous) => !previous);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  event.stopPropagation();
                  setIsFlipped((previous) => !previous);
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
                    <span className="category-tag" style={{ backgroundColor: category.bgColor, color: category.color, border: `1px solid ${category.borderColor}` }}>{category.shortName}</span>
                    <span className="flashcard-source">{isOfficial ? `SERUMS ${currentQ.year}${currentQ.page ? ` · pág. ${currentQ.page}` : ''}` : 'Tarjeta de práctica IA'}</span>
                  </div>
                  <p className="flashcard-question-text">{currentQ.question}</p>
                  {currentQ.options && (
                    <ol className="flashcard-options-list" aria-label="Alternativas">
                      {Object.entries(currentQ.options).map(([letter, option]) => (
                        <li key={letter}><span>{letter}</span><p>{option}</p></li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="flashcard-face flashcard-back" aria-hidden={!isFlipped}>
                  <div className="flashcard-top-row">
                    <span className="flashcard-correct-badge"><CheckCircle2 size={15} /><span>Clave {currentQ.correctAnswer}</span></span>
                    <span className="flashcard-source">{category.shortName}</span>
                  </div>
                  <div className="flashcard-answer-box"><strong>{currentQ.correctAnswer}.</strong> {correctOptionText}</div>
                  {explanation && (
                    <div className="flashcard-explanation">
                      <div className="flashcard-detail-heading"><BookOpen size={14} /><span>Fundamento</span></div>
                      <ExplanationContent text={explanation} />
                    </div>
                  )}
                  {pearl && (
                    <div className="flashcard-pearl-box">
                      <div className="feedback-title"><Sparkles size={14} /><span>Perla para el examen</span></div>
                      <p className="feedback-body">{pearl}</p>
                    </div>
                  )}
                  <section className="flashcard-citations" aria-label="Fuentes de la tarjeta">
                    <div className="flashcard-citations-heading"><BookOpen size={14} /><span>{isOfficial ? 'Fuente del banco oficial' : (referenceSources.length ? 'Referencias oficiales' : 'Cita pendiente de verificar')}</span></div>
                    {isOfficial && (
                      <div className="flashcard-official-citation">
                        {officialExamUrl ? (
                          <a href={officialExamUrl} target="_blank" rel="noopener noreferrer">
                            <span><strong>{officialExamCitation}</strong><small>Documento oficial MINSA</small></span>
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        ) : (
                          <p>{officialExamCitation}</p>
                        )}
                      </div>
                    )}
                    {currentQ.references && <p className="flashcard-citation-detail">Cita recuperada: {currentQ.references}</p>}
                    {referenceSources.length ? (
                      <ul>{referenceSources.map((source) => {
                        const pages = retrievedBySource.get(source.id) || [];
                        const pdfHref = pages.length ? `${source.url}#page=${pages[0]}` : source.url;
                        return (
                          <li key={source.id}>
                            <a href={pdfHref} target="_blank" rel="noopener noreferrer">
                              <span>
                                <strong>{source.title}</strong>
                                <small>{source.citation}{pages.length ? ` · ${pages.length === 1 ? `Pág. PDF ${pages[0]}` : `Págs. PDF ${pages.join(', ')}`}` : ''}</small>
                              </span>
                              <ExternalLink size={14} aria-hidden="true" />
                            </a>
                            {source.sectionLabel && <small className="flashcard-source-sections">Alcance: {source.sectionLabel}</small>}
                            {(source.pageUrl || (source.updates && source.updates.length > 0)) && (
                              <div className="flashcard-source-links">
                                {source.pageUrl && <a className="flashcard-source-update" href={source.pageUrl} target="_blank" rel="noopener noreferrer">Ficha oficial en gob.pe<ExternalLink size={12} aria-hidden="true" /></a>}
                                {source.updates?.map((update) => <a key={update.url} className="flashcard-source-update" href={update.url} target="_blank" rel="noopener noreferrer">{update.label}<ExternalLink size={12} aria-hidden="true" /></a>)}
                              </div>
                            )}
                          </li>
                        );
                      })}</ul>
                    ) : (
                      !isOfficial && (
                        <p>{currentQ.references ? `Referencia preliminar: ${currentQ.references}. Contrasta con la norma vigente.` : 'No se recuperó una fuente oficial del MINSA/INS en el índice local para esta tarjeta.'}</p>
                      )
                    )}
                  </section>
                </div>
              </div>
            </div>

            <div className="flash-actions">
              <button type="button" className="btn-secondary" onClick={handlePrev} disabled={currentIndex === 0}>
                <ChevronLeft size={16} /><span className="hide-on-mobile">Anterior</span>
              </button>
              {isFlipped ? (
                <div className="flash-rate" role="group" aria-label="¿Qué tan bien la sabías?">
                  <button id="btn-rate-hard" type="button" className="rate-btn is-hard" onClick={() => handleRate('hard')}>Difícil</button>
                  <button id="btn-rate-medium" type="button" className="rate-btn is-medium" onClick={() => handleRate('medium')}>Dudosa</button>
                  <button id="btn-rate-easy" type="button" className="rate-btn is-easy" onClick={() => handleRate('easy')}>Dominada</button>
                </div>
              ) : (
                <button type="button" className="btn-primary flash-reveal" onClick={() => setIsFlipped(true)}>Ver la clave</button>
              )}
              <button type="button" className="btn-secondary" onClick={handleNext} disabled={currentIndex === deck.length - 1}>
                <span className="hide-on-mobile">Siguiente</span><ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default FlashcardsPage;
