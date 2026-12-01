import React, { useState, useEffect, useRef } from 'react';
import { Flag, Bookmark, Sparkles, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Target, BookOpen, Bot, RefreshCw } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { explainOfficialQuestion, getAiActivity, subscribeAiActivity } from '../../services/aiService';
import { useCareer } from '../../context/CareerContext';
import { ReferencePanel } from '../Common/ReferencePanel';
import { ExplanationContent } from '../Common/ExplanationContent';

// Explicaciones IA de preguntas oficiales, guardadas en el navegador para no repetir llamadas
const EXPLANATION_CACHE_KEY = 'serums_ai_explanations';
const MAX_CACHED_EXPLANATIONS = 500;

function normalizeExplanationPayload(entry) {
  if (!entry) return null;
  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    return trimmed ? { text: trimmed, references: '', referenceSourceIds: [], retrievedSources: [] } : null;
  }
  if (typeof entry === 'object' && entry.text) {
    return {
      text: String(entry.text).trim(),
      references: String(entry.references || ''),
      referenceSourceIds: Array.isArray(entry.referenceSourceIds) ? entry.referenceSourceIds : [],
      retrievedSources: Array.isArray(entry.retrievedSources) ? entry.retrievedSources : []
    };
  }
  return null;
}

function readCachedExplanation(questionId) {
  try {
    const cache = JSON.parse(localStorage.getItem(EXPLANATION_CACHE_KEY) || '{}');
    return normalizeExplanationPayload(cache[questionId]);
  } catch {
    return null;
  }
}

function cacheExplanation(questionId, payload) {
  try {
    const cache = JSON.parse(localStorage.getItem(EXPLANATION_CACHE_KEY) || '{}');
    cache[questionId] = payload;
    const ids = Object.keys(cache);
    if (ids.length > MAX_CACHED_EXPLANATIONS) {
      ids.slice(0, ids.length - MAX_CACHED_EXPLANATIONS).forEach((id) => delete cache[id]);
    }
    localStorage.setItem(EXPLANATION_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage lleno o no disponible: la explicación solo se muestra en pantalla
  }
}

export function QuestionCard({
  question,
  currentIndex,
  totalQuestions,
  selectedOption,
  onSelectOption,
  onNext,
  onPrev,
  isFlagged,
  onToggleFlag,
  isSaved,
  onToggleSave,
  fontSize,
  isReviewMode,
  showInstantFeedback = false,
  allowInfiniteNext = false,
  nextButtonLabel = 'Siguiente',
  isLoadingNext = false
}) {
  const career = useCareer();
  const [aiExplanation, setAiExplanation] = useState(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');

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
    setAiExplanation(question ? readCachedExplanation(question.id) : null);
    setExplainError('');
    setIsExplaining(false);
  }, [question?.id]);

  if (!question) return null;

  // Las preguntas oficiales solo traen la clave; las generadas con IA ya incluyen su explicación
  const isOfficialQuestion = !question.whyThisQuestion && !String(question.id).startsWith('ai-gen');

  const handleExplainWithAi = async () => {
    const questionId = question.id;
    setIsExplaining(true);
    setExplainError('');
    try {
      const payload = normalizeExplanationPayload(
        await explainOfficialQuestion({ question, careerId: question.career || career.id })
      );
      if (payload) {
        cacheExplanation(questionId, payload);
        setAiExplanation(payload);
      }
    } catch (err) {
      setExplainError(err.message || 'No se pudo generar la explicación.');
    } finally {
      setIsExplaining(false);
    }
  };

  const category = CATEGORIES[question.category] || CATEGORIES.all;
  const isFirst = currentIndex === 0;
  const isLast = allowInfiniteNext ? false : (currentIndex === totalQuestions - 1);

  const isAnswered = selectedOption !== undefined && selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === question.correctAnswer;
  const showFeedback = isReviewMode || (showInstantFeedback && isAnswered);

  // Al cambiar de pregunta, reiniciar el scroll interno de la tarjeta y subir la vista si quedó fuera en móvil
  const cardRef = useRef(null);
  const bodyRef = useRef(null);
  const lastQuestionId = useRef(question.id);
  useEffect(() => {
    if (lastQuestionId.current === question.id) return;
    lastQuestionId.current = question.id;
    bodyRef.current?.scrollTo({ top: 0 });
    const el = cardRef.current;
    if (!el || el.offsetParent === null) return;
    const stickyOffset =
      (document.querySelector('.main-header')?.offsetHeight || 0) +
      (el.closest('.exam-grid-layout') ? document.querySelector('.exam-top-bar')?.offsetHeight || 0 : 0) +
      16;
    const top = el.getBoundingClientRect().top;
    if (top < stickyOffset) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: top - stickyOffset, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [question.id]);

  // Las preguntas oficiales solo traen "La respuesta correcta es la opción X": no se repite
  const explanationText = question.explanation && !/^La respuesta correcta es la opción [A-D]\b/.test(question.explanation.trim())
    ? question.explanation
    : '';
  const correctText = question.options?.[question.correctAnswer];

  let verdictClass = 'is-neutral';
  let verdictTitle = 'Sin responder.';
  if (isAnswered) {
    verdictClass = isCorrect ? 'is-correct' : 'is-incorrect';
    verdictTitle = isCorrect ? 'Correcto.' : 'Incorrecto.';
  }

  return (
    <article className="question-card" id={`question-card-${question.id}`} ref={cardRef}>
      <div className="question-header-meta">
        <div className="question-number-tag">
          <span>Pregunta {currentIndex + 1} de {totalQuestions}</span>
          <span className="question-source">
            {isOfficialQuestion
              ? `SERUMS ${question.year}${question.page ? ` · pág. ${question.page}` : ''}`
              : 'Generada con IA'}
          </span>
        </div>

        <div className="question-header-actions">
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

          <div className="question-tools">
            <button
              id={`btn-flag-${question.id}`}
              type="button"
              className={`tool-icon-btn ${isFlagged ? 'flagged' : ''}`}
              onClick={onToggleFlag}
              aria-pressed={!!isFlagged}
              aria-label={isFlagged ? 'Quitar marca de revisión' : 'Marcar para revisar'}
              title={isFlagged ? 'Quitar marca' : 'Marcar para revisar (F)'}
            >
              <Flag size={17} />
            </button>

            <button
              id={`btn-save-${question.id}`}
              type="button"
              className={`tool-icon-btn ${isSaved ? 'saved' : ''}`}
              onClick={onToggleSave}
              aria-pressed={!!isSaved}
              aria-label={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
              title={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
            >
              <Bookmark size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="question-card-body" ref={bodyRef}>
        <p className="question-stem" style={{ fontSize: `calc(${fontSize}rem * 1.02)` }}>
          {question.question}
        </p>

        <div className="options-list" role="group" aria-label="Alternativas">
          {Object.entries(question.options).map(([letter, text]) => {
            const isSelected = selectedOption === letter;
            const isKey = letter === question.correctAnswer;
            let optionClass = 'option-item';

            if (showFeedback) {
              if (isKey) optionClass += ' correct';
              else if (isSelected) optionClass += ' incorrect';
              else optionClass += ' dimmed';
            } else if (isSelected) {
              optionClass += ' selected';
            }

            return (
              <button
                key={letter}
                id={`option-${question.id}-${letter}`}
                type="button"
                className={optionClass}
                onClick={() => onSelectOption(letter)}
                disabled={isReviewMode || (showInstantFeedback && isAnswered)}
                aria-pressed={isSelected}
              >
                <span className="option-letter">{letter}</span>
                <span className="option-text" style={{ fontSize: `${fontSize * 0.92}rem` }}>
                  {text}
                </span>
                {showFeedback && isKey && (
                  <span className="option-status">
                    <CheckCircle2 size={16} />
                    <span className="hide-on-mobile">Clave</span>
                  </span>
                )}
                {showFeedback && isSelected && !isKey && (
                  <span className="option-status">
                    <XCircle size={16} />
                    <span className="hide-on-mobile">Tu respuesta</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <section className="feedback-panel" aria-live="polite">
            <div className={`feedback-verdict ${verdictClass}`}>
              {isAnswered ? (isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />) : <Target size={18} />}
              <strong>{verdictTitle}</strong>
              {!isCorrect && (
                <span>La respuesta correcta es la {question.correctAnswer}{correctText ? `: ${correctText}` : ''}.</span>
              )}
            </div>

            {question.whyThisQuestion && (
              <div className="feedback-block">
                <div className="feedback-title">
                  <Target size={14} />
                  <span>Por qué importa en el SERUMS</span>
                </div>
                <p className="feedback-body">{question.whyThisQuestion}</p>
              </div>
            )}

            {explanationText && (
              <div className="feedback-block">
                <div className="feedback-title">
                  <BookOpen size={14} />
                  <span>{isOfficialQuestion ? 'Comentario' : 'Justificación clínica y normativa'}</span>
                </div>
                <ExplanationContent text={explanationText} />
              </div>
            )}

            {isOfficialQuestion && (
              <div className="feedback-block">
                {aiExplanation ? (
                  <>
                    <div className="feedback-title">
                      <Bot size={14} />
                      <span>Explicación con IA</span>
                    </div>
                    <ExplanationContent text={aiExplanation.text} />
                    {aiExplanation.retrievedSources?.length > 0 && (
                      <div className="reference-feedback-block">
                        <ReferencePanel
                          references={aiExplanation.references}
                          sourceIds={aiExplanation.referenceSourceIds}
                          retrievedSources={aiExplanation.retrievedSources}
                        />
                      </div>
                    )}
                    <p className="feedback-note">
                      Generada con IA a partir de la clave oficial del MINSA. Puede contener errores: contrástala con la norma técnica vigente.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="feedback-title">
                      <Bot size={14} />
                      <span>¿Por qué es la {question.correctAnswer}?</span>
                    </div>
                    <button
                      type="button"
                      className="action-btn"
                      onClick={handleExplainWithAi}
                      disabled={isExplaining}
                    >
                      {isExplaining ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      <span>
                        {isExplaining
                          ? (cooldownLeft > 0 ? `Esperando turno de Groq (${cooldownLeft}s)…` : 'Preparando la explicación…')
                          : 'Explicar la respuesta con IA'}
                      </span>
                    </button>
                  </>
                )}
                {explainError && <p className="feedback-error">{explainError}</p>}
              </div>
            )}

            {question.pearl && question.pearl !== question.explanation && (
              <div className="feedback-block">
                <div className="feedback-title" style={{ color: 'var(--warning)' }}>
                  <Sparkles size={14} />
                  <span>Perla para el examen</span>
                </div>
                <p className="feedback-body">{question.pearl}</p>
              </div>
            )}

            {(question.references || String(question.id || '').startsWith('ai-gen')) && (
              <div className="feedback-block reference-feedback-block">
                <ReferencePanel
                  references={question.references}
                  sourceIds={question.referenceSourceIds}
                  retrievedSources={question.retrievedSources}
                />
              </div>
            )}
          </section>
        )}
      </div>

      <footer className="question-navigation">
        <button
          id="btn-prev-question"
          type="button"
          className="btn-secondary"
          onClick={onPrev}
          disabled={isFirst}
        >
          <ChevronLeft size={18} />
          <span>Anterior</span>
        </button>

        <span className="keyboard-shortcuts-hint">
          <kbd>A</kbd>–<kbd>D</kbd> responder <kbd>←</kbd><kbd>→</kbd> moverse <kbd>F</kbd> marcar
        </span>

        <button
          id="btn-next-question"
          type="button"
          className="btn-primary"
          onClick={onNext}
          disabled={isLast || isLoadingNext}
        >
          {isLoadingNext ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              <span>Generando…</span>
            </>
          ) : (
            <>
              <span>{nextButtonLabel}</span>
              <ChevronRight size={18} />
            </>
          )}
        </button>
      </footer>
    </article>
  );
}
