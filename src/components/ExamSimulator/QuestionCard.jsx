import React, { useState, useEffect, useRef } from 'react';
import { Flag, Bookmark, Sparkles, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Target, BookOpen, Bot, RefreshCw } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { explainOfficialQuestion } from '../../services/aiService';
import { useCareer } from '../../context/CareerContext';
import { ReferencePanel } from '../Common/ReferencePanel';

// Explicaciones IA de preguntas oficiales, guardadas en el navegador para no repetir llamadas
const EXPLANATION_CACHE_KEY = 'serums_ai_explanations';
const MAX_CACHED_EXPLANATIONS = 500;

function readCachedExplanation(questionId) {
  try {
    const cache = JSON.parse(localStorage.getItem(EXPLANATION_CACHE_KEY) || '{}');
    return cache[questionId] || '';
  } catch {
    return '';
  }
}

function cacheExplanation(questionId, text) {
  try {
    const cache = JSON.parse(localStorage.getItem(EXPLANATION_CACHE_KEY) || '{}');
    cache[questionId] = text;
    const ids = Object.keys(cache);
    if (ids.length > MAX_CACHED_EXPLANATIONS) {
      ids.slice(0, ids.length - MAX_CACHED_EXPLANATIONS).forEach((id) => delete cache[id]);
    }
    localStorage.setItem(EXPLANATION_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage lleno o no disponible: la explicación solo se muestra en pantalla
  }
}

function parseExplanationSections(value) {
  const text = String(value || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return [];

  const headingPattern = /(?:^|\n)[ \t]*\*{0,2}(JUSTIFICACI[ÓO]N(?:[ \t]+DE[ \t]+LA[ \t]+RESPUESTA[ \t]+CORRECTA)?|DESCARTE[ \t]+DE[ \t]+DISTRACTORES|AN[ÁA]LISIS[ \t]+DE[ \t]+DISTRACTORES)\*{0,2}[ \t]*:[ \t]*\*{0,2}[ \t]*/gi;
  const matches = [...text.matchAll(headingPattern)];
  if (matches.length === 0) return [{ kind: 'prose', title: '', body: text }];

  const sections = [];
  const intro = text.slice(0, matches[0].index).trim();
  if (intro) sections.push({ kind: 'prose', title: '', body: intro });

  matches.forEach((match, index) => {
    const heading = match[1].toLocaleUpperCase('es-PE');
    const kind = heading.startsWith('JUSTIFICACI') ? 'rationale' : 'distractors';
    const nextMatch = matches[index + 1];
    const bodyStart = match.index + match[0].length;
    const body = text.slice(bodyStart, nextMatch ? nextMatch.index : text.length).trim();

    if (!body) return;
    sections.push({
      kind,
      title: kind === 'rationale' ? 'Por qué esta respuesta es correcta' : 'Por qué las otras opciones no aplican',
      body
    });
  });

  return sections.length ? sections : [{ kind: 'prose', title: '', body: text }];
}

function parseDistractorItems(value) {
  const lines = String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const startsOption = (line) => /^(?:[-*•]\s*)?Opción\s+[A-D]\b/i.test(line);
  if (!lines.some(startsOption)) return [];

  const items = [];
  let current = null;
  for (const line of lines) {
    const cleaned = line.replace(/^[-*•]\s*/, '');
    const match = cleaned.match(/^Opción\s+([A-D])(?:\s*[:.)-]\s*)(.*)$/i);
    if (match) {
      if (current) items.push(current);
      current = { letter: match[1].toUpperCase(), text: match[2].trim() };
    } else if (current) {
      current.text = `${current.text} ${cleaned}`.trim();
    } else {
      return [];
    }
  }
  if (current) items.push(current);
  return items;
}

function ExplanationContent({ text }) {
  const sections = parseExplanationSections(text);
  if (sections.length === 0) return null;
  if (sections.length === 1 && sections[0].kind === 'prose') {
    return <div className="feedback-body">{sections[0].body}</div>;
  }

  return (
    <div className="clinical-explanation">
      {sections.map((section, index) => {
        const distractors = section.kind === 'distractors' ? parseDistractorItems(section.body) : [];
        return (
          <section key={`${section.kind}-${index}`} className={`clinical-explanation-section is-${section.kind}`}>
            {section.title && <h4 className="clinical-explanation-title">{section.title}</h4>}
            {distractors.length > 0 ? (
              <ul className="clinical-distractor-list">
                {distractors.map((item) => (
                  <li key={item.letter}>
                    <span className="clinical-option-letter">{item.letter}</span>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="clinical-explanation-copy">{section.body}</p>
            )}
          </section>
        );
      })}
    </div>
  );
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
  const [aiExplanation, setAiExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');

  useEffect(() => {
    setAiExplanation(question ? readCachedExplanation(question.id) : '');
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
      const text = await explainOfficialQuestion({ question, careerId: question.career || career.id });
      cacheExplanation(questionId, text);
      setAiExplanation(text);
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

  // Al cambiar de pregunta, si la tarjeta quedó arriba de la vista (p. ej. tras pulsar "Siguiente" al fondo), subir hasta ella
  const cardRef = useRef(null);
  const lastQuestionId = useRef(question.id);
  useEffect(() => {
    if (lastQuestionId.current === question.id) return;
    lastQuestionId.current = question.id;
    const el = cardRef.current;
    if (!el || el.offsetParent === null) return;
    const stickyOffset =
      (document.querySelector('.main-header')?.offsetHeight || 0) +
      (document.querySelector('.main-nav-bar')?.offsetHeight || 0) +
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

      <p className="question-stem" style={{ fontSize: `calc(${fontSize}rem * 1.07)` }}>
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
              <span className="option-text" style={{ fontSize: `${fontSize * 0.95}rem` }}>
                {text}
              </span>
              {showFeedback && isKey && (
                <span className="option-status">
                  <CheckCircle2 size={18} />
                  <span className="hide-on-mobile">Clave</span>
                </span>
              )}
              {showFeedback && isSelected && !isKey && (
                <span className="option-status">
                  <XCircle size={18} />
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
            {isAnswered ? (isCorrect ? <CheckCircle2 size={19} /> : <XCircle size={19} />) : <Target size={19} />}
            <strong>{verdictTitle}</strong>
            {!isCorrect && (
              <span>La respuesta correcta es la {question.correctAnswer}{correctText ? `: ${correctText}` : ''}.</span>
            )}
          </div>

          {question.whyThisQuestion && (
            <div className="feedback-block">
              <div className="feedback-title">
                <Target size={15} />
                <span>Por qué importa en el SERUMS</span>
              </div>
              <p className="feedback-body">{question.whyThisQuestion}</p>
            </div>
          )}

          {explanationText && (
            <div className="feedback-block">
              <div className="feedback-title">
                <BookOpen size={15} />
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
                    <Bot size={15} />
                    <span>Explicación con IA</span>
                  </div>
                  <ExplanationContent text={aiExplanation} />
                  <p className="feedback-note">
                    Generada con IA a partir de la clave oficial del MINSA. Puede contener errores: contrástala con la norma técnica vigente.
                  </p>
                </>
              ) : (
                <>
                  <div className="feedback-title">
                    <Bot size={15} />
                    <span>¿Por qué es la {question.correctAnswer}?</span>
                  </div>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={handleExplainWithAi}
                    disabled={isExplaining}
                  >
                    {isExplaining ? <RefreshCw size={15} className="animate-spin" /> : <Sparkles size={15} />}
                    <span>{isExplaining ? 'Preparando la explicación…' : 'Explicar la respuesta con IA'}</span>
                  </button>
                </>
              )}
              {explainError && <p className="feedback-error">{explainError}</p>}
            </div>
          )}

          {question.pearl && question.pearl !== question.explanation && (
            <div className="feedback-block">
              <div className="feedback-title" style={{ color: 'var(--warning)' }}>
                <Sparkles size={15} />
                <span>Perla para el examen</span>
              </div>
              <p className="feedback-body">{question.pearl}</p>
            </div>
          )}

          {(question.references || String(question.id || '').startsWith('ai-gen')) && (
            <div className="feedback-block reference-feedback-block">
              <ReferencePanel references={question.references} sourceIds={question.referenceSourceIds} />
            </div>
          )}
        </section>
      )}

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
