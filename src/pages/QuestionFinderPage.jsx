import React, { useState, useEffect, useMemo } from 'react';
import { Search, Sparkles, CheckCircle2, Bookmark, X, BookOpen, Target, SearchX } from 'lucide-react';
import { CATEGORIES, EXAM_YEARS } from '../data/categories';
import { fetchCloudAiQuestions, isSupabaseConfigured } from '../services/supabaseClient';
import { sanitizeMedicalSearch } from '../utils/securitySanitizer';
import { PulseRadarLoader } from '../components/Common/AnimatedIcons';
import { ReferencePanel } from '../components/Common/ReferencePanel';
import { ExplanationContent } from '../components/Common/ExplanationContent';

const PAGE_SIZE = 50;
const TRIVIAL_EXPLANATION = /^La respuesta correcta es la opción [A-D]\b/;

const isOfficial = (q) => !q.whyThisQuestion && !String(q.id).startsWith('ai-gen') && !!q.year;
const sourceLabel = (q) => (isOfficial(q) ? `SERUMS ${q.year} · #${q.number}` : 'Banco IA');

function QuestionDetailView({ mq, savedQuestions, onToggleSave, fontSize, onClose }) {
  if (!mq) return null;
  const mcat = CATEGORIES[mq.category] || CATEGORIES.all;
  const mExplanation = mq.explanation && !TRIVIAL_EXPLANATION.test(mq.explanation.trim()) ? mq.explanation : '';
  const mPearl = mq.pearl && mq.pearl !== mq.explanation ? mq.pearl : '';
  const mSaved = !!savedQuestions[mq.id];
  const hasNotes = mq.whyThisQuestion || mExplanation || mPearl || mq.references || !isOfficial(mq);

  return (
    <article className="finder-detail-card">
      <div className="question-header-meta">
        <div className="question-number-tag">
          <span>{isOfficial(mq) ? `Pregunta ${mq.number}` : 'Pregunta del banco IA'}</span>
          {isOfficial(mq) && (
            <span className="question-source">SERUMS {mq.year}{mq.page ? ` · pág. ${mq.page}` : ''}</span>
          )}
        </div>
        <div className="question-header-actions">
          <span
            className="category-tag"
            style={{
              backgroundColor: mcat.bgColor,
              color: mcat.color,
              border: `1px solid ${mcat.borderColor}`
            }}
          >
            {mcat.shortName}
          </span>
          <div className="question-tools">
            <button
              type="button"
              className={`tool-icon-btn ${mSaved ? 'saved' : ''}`}
              onClick={() => onToggleSave(mq)}
              aria-pressed={mSaved}
              aria-label={mSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
              title={mSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
            >
              <Bookmark size={16} />
            </button>
            {onClose && (
              <button
                type="button"
                className="tool-icon-btn"
                onClick={onClose}
                aria-label="Cerrar"
                title="Cerrar (Esc)"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="finder-detail-body">
        <h2 id={onClose ? 'finder-modal-title' : 'finder-inspector-title'} className="question-stem" style={{ fontSize: `calc(${fontSize || 1}rem * 1.02)` }}>
          {mq.question}
        </h2>

        <div className="options-list" role="list">
          {Object.entries(mq.options).map(([letter, text]) => {
            const isKey = letter === mq.correctAnswer;
            return (
              <div key={letter} role="listitem" className={`option-item ${isKey ? 'correct' : ''}`} style={{ cursor: 'default' }}>
                <span className="option-letter">{letter}</span>
                <span className="option-text" style={{ fontSize: `${(fontSize || 1) * 0.92}rem` }}>{text}</span>
                {isKey && (
                  <span className="option-status">
                    <CheckCircle2 size={16} />
                    <span className="hide-on-mobile">Clave</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {hasNotes && (
          <section className="feedback-panel">
            {mq.whyThisQuestion && (
              <div className="feedback-block">
                <div className="feedback-title">
                  <Target size={14} />
                  <span>Por qué importa en el SERUMS</span>
                </div>
                <p className="feedback-body">{mq.whyThisQuestion}</p>
              </div>
            )}
            {mExplanation && (
              <div className="feedback-block">
                <div className="feedback-title">
                  <BookOpen size={14} />
                  <span>{isOfficial(mq) ? 'Comentario' : 'Justificación clínica y normativa'}</span>
                </div>
                <ExplanationContent text={mExplanation} />
              </div>
            )}
            {mPearl && (
              <div className="feedback-block">
                <div className="feedback-title" style={{ color: 'var(--warning)' }}>
                  <Sparkles size={14} />
                  <span>Perla para el examen</span>
                </div>
                <p className="feedback-body">{mPearl}</p>
              </div>
            )}
            {(mq.references || !isOfficial(mq)) && (
              <div className="feedback-block reference-feedback-block">
                <ReferencePanel
                  references={mq.references}
                  sourceIds={mq.referenceSourceIds}
                  retrievedSources={mq.retrievedSources}
                />
              </div>
            )}
          </section>
        )}
      </div>
    </article>
  );
}

export function QuestionFinderPage({
  allQuestions,
  savedQuestions,
  onToggleSave,
  fontSize,
  careerId = 'medicina'
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [mobileModalQuestion, setMobileModalQuestion] = useState(null);
  const [cloudQuestions, setCloudQuestions] = useState([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (selectedYear === 'cloud_ia' && isSupabaseConfigured()) {
      setIsLoadingCloud(true);
      fetchCloudAiQuestions({ category: selectedCategory, careerId, limit: 100 })
        .then((items) => setCloudQuestions(items))
        .finally(() => setIsLoadingCloud(false));
    }
  }, [selectedYear, selectedCategory, careerId]);

  const activeQuestionSource = selectedYear === 'cloud_ia' ? cloudQuestions : allQuestions;

  const filteredList = useMemo(() => {
    const term = sanitizeMedicalSearch(searchTerm).toLowerCase().trim();
    return activeQuestionSource.filter((q) => {
      const matchYear = selectedYear === 'all' || selectedYear === 'cloud_ia' || q.year === selectedYear;
      const matchCat = selectedCategory === 'all' || q.category === selectedCategory;

      if (!matchYear || !matchCat) return false;
      if (!term) return true;

      const fullText = (
        q.question + ' ' +
        Object.values(q.options).join(' ') + ' ' +
        (q.pearl || '') + ' ' +
        (q.explanation || '')
      ).toLowerCase();

      return fullText.includes(term);
    });
  }, [activeQuestionSource, searchTerm, selectedYear, selectedCategory]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchTerm, selectedYear, selectedCategory]);

  const selectedQuestion = useMemo(() => {
    if (filteredList.length === 0) return null;
    return filteredList.find((q) => q.id === selectedQuestionId) || filteredList[0];
  }, [filteredList, selectedQuestionId]);

  useEffect(() => {
    if (!mobileModalQuestion) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMobileModalQuestion(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileModalQuestion]);

  const isCloud = selectedYear === 'cloud_ia';
  const cloudUnavailable = isCloud && !isSupabaseConfigured();
  const hasActiveFilters = Boolean(searchTerm) || selectedYear !== 'all' || selectedCategory !== 'all';
  const remaining = Math.max(0, filteredList.length - visibleCount);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedYear('all');
    setSelectedCategory('all');
  };

  const handleSelectRow = (q) => {
    setSelectedQuestionId(q.id);
    if (window.innerWidth <= 1023) {
      setMobileModalQuestion(q);
    }
  };

  return (
    <div className="finder-workspace" id="question-finder-view">
      {/* BARRA COMPACTA DE BÚSQUEDA Y FILTROS */}
      <header className="finder-toolbar" aria-label="Filtros del buscador">
        <div className="finder-toolbar-top">
          <div className="finder-search-box">
            <label htmlFor="search-questions-input" className="visually-hidden">Buscar en las 500 preguntas oficiales</label>
            <Search className="search-icon" size={16} />
            <input
              id="search-questions-input"
              type="search"
              placeholder="Buscar en 500 preguntas: dengue, anemia, Zuspan, GeneXpert, RIS…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(sanitizeMedicalSearch(e.target.value))}
            />
            {searchTerm && (
              <button
                type="button"
                className="finder-search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Borrar la búsqueda"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="finder-exam-strip" role="radiogroup" aria-label="Examen">
            {EXAM_YEARS.map((y) => {
              const isSelected = selectedYear === y.id;
              return (
                <button
                  key={y.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`ws-seg-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedYear(y.id)}
                >
                  <span>{y.short || y.name}</span>
                </button>
              );
            })}
          </div>

          <div className="finder-count-group">
            <span className="ws-mono-pill" aria-live="polite">
              {filteredList.length} {filteredList.length === 1 ? 'preg.' : 'preg.'}
            </span>
            {hasActiveFilters && (
              <button type="button" className="link-btn finder-clear-link" onClick={clearFilters}>
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="finder-cat-strip" role="radiogroup" aria-label="Área del temario">
          {Object.values(CATEGORIES).map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`finder-cat-chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span className="ws-cat-dot" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                <span>{cat.shortName}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* PANEL MAESTRO-DETALLE EN UNA SOLA PANTALLA */}
      {isCloud && isLoadingCloud ? (
        <div className="empty-state finder-empty" role="status">
          <PulseRadarLoader size={36} color="var(--primary)" />
          <p className="empty-state-title">Cargando el banco IA…</p>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="empty-state finder-empty">
          <span className="empty-state-icon"><SearchX size={24} /></span>
          <p className="empty-state-title">
            {cloudUnavailable ? 'El banco IA en la nube no está disponible.' : 'Ninguna pregunta coincide.'}
          </p>
          <p className="empty-state-body">
            {cloudUnavailable
              ? 'Esta instalación no está conectada a la base de datos. Puedes buscar en los cinco exámenes oficiales.'
              : 'Prueba con otra palabra o quita los filtros de examen y área.'}
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn-secondary" onClick={clearFilters}>Quitar filtros</button>
          )}
        </div>
      ) : (
        <div className="finder-split">
          <div className="finder-list-pane" aria-label="Lista de preguntas coincidentes">
            <div className="finder-list-scroll">
              {filteredList.slice(0, visibleCount).map((q) => {
                const cat = CATEGORIES[q.category] || CATEGORIES.all;
                const isSaved = !!savedQuestions[q.id];
                const isSelected = selectedQuestion?.id === q.id;

                return (
                  <div
                    key={q.id}
                    className={`finder-row ${isSelected ? 'is-selected' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => handleSelectRow(q)}
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSelectRow(q);
                      }
                    }}
                  >
                    <div className="finder-row-main">
                      <div className="finder-row-meta">
                        <span className="ws-cat-dot" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                        <span className="finder-row-cat">{cat.shortName}</span>
                        <span className="finder-row-src">{sourceLabel(q)}</span>
                        <span className="finder-row-key">Clave {q.correctAnswer}</span>
                      </div>
                      <p className="finder-row-question">{q.question}</p>
                    </div>

                    <button
                      type="button"
                      className={`tool-icon-btn finder-row-save ${isSaved ? 'saved' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(q);
                      }}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
                      title={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
                    >
                      <Bookmark size={14} />
                    </button>
                  </div>
                );
              })}

              {remaining > 0 && (
                <div className="finder-list-more">
                  <button type="button" className="btn-secondary action-btn-sm" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
                    Mostrar {Math.min(PAGE_SIZE, remaining)} más ({remaining} restantes)
                  </button>
                </div>
              )}
            </div>
          </div>

          <section className="finder-detail-pane" aria-labelledby="finder-inspector-title">
            <QuestionDetailView
              mq={selectedQuestion}
              savedQuestions={savedQuestions}
              onToggleSave={onToggleSave}
              fontSize={fontSize}
            />
          </section>
        </div>
      )}

      {/* MODAL PARA TABLET VERTICAL / MÓVIL */}
      {mobileModalQuestion && (
        <div className="modal-backdrop" onClick={() => setMobileModalQuestion(null)}>
          <div
            className="modal-content finder-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="finder-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <QuestionDetailView
              mq={mobileModalQuestion}
              savedQuestions={savedQuestions}
              onToggleSave={onToggleSave}
              fontSize={fontSize}
              onClose={() => setMobileModalQuestion(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionFinderPage;
