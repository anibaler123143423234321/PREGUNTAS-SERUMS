import React, { useState, useEffect, useMemo } from 'react';
import { Search, Sparkles, CheckCircle2, Bookmark, Eye, X, BookOpen, Target, SearchX } from 'lucide-react';
import { CATEGORIES, EXAM_YEARS } from '../../data/categories';
import { fetchCloudAiQuestions, isSupabaseConfigured } from '../../services/supabaseClient';
import { sanitizeMedicalSearch } from '../../utils/securitySanitizer';
import { PulseRadarLoader } from '../Common/AnimatedIcons';
import { ReferencePanel } from '../Common/ReferencePanel';
import { ExplanationContent } from '../Common/ExplanationContent';

const PAGE_SIZE = 40;
const TRIVIAL_EXPLANATION = /^La respuesta correcta es la opción [A-D]\b/;

const isOfficial = (q) => !q.whyThisQuestion && !String(q.id).startsWith('ai-gen') && !!q.year;
const sourceLabel = (q) => (isOfficial(q) ? `SERUMS ${q.year} · pregunta ${q.number}` : 'Banco IA');

export function QuestionFinder({
  allQuestions,
  savedQuestions,
  onToggleSave,
  fontSize,
  careerId = 'medicina'
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeQuestionModal, setActiveQuestionModal] = useState(null);
  const [cloudQuestions, setCloudQuestions] = useState([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Cargar preguntas de Supabase Cloud cuando se selecciona el filtro
  useEffect(() => {
    if (selectedYear === 'cloud_ia' && isSupabaseConfigured()) {
      setIsLoadingCloud(true);
      fetchCloudAiQuestions({ category: selectedCategory, careerId, limit: 100 })
        .then((items) => {
          setCloudQuestions(items);
        })
        .finally(() => {
          setIsLoadingCloud(false);
        });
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

  useEffect(() => {
    if (!activeQuestionModal) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setActiveQuestionModal(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeQuestionModal]);

  const isCloud = selectedYear === 'cloud_ia';
  const cloudUnavailable = isCloud && !isSupabaseConfigured();
  const hasActiveFilters = Boolean(searchTerm) || selectedYear !== 'all' || selectedCategory !== 'all';
  const remaining = Math.max(0, filteredList.length - visibleCount);
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedYear('all');
    setSelectedCategory('all');
  };

  return (
    <div className="question-finder-view" id="question-finder-view">
      <header className="page-head">
        <div>
          <span className="eyebrow">Buscador</span>
          <h1 className="page-title">Busca en las 500 preguntas oficiales</h1>
        </div>
      </header>

      <div className="tutor-filter-bar">
        <div className="search-input-wrapper" style={{ minWidth: '100%' }}>
          <label htmlFor="search-questions-input" className="visually-hidden">Buscar preguntas</label>
          <Search className="search-icon" size={18} />
          <input
            id="search-questions-input"
            type="search"
            placeholder="Dengue, anemia, Zuspan, GeneXpert, categorización…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(sanitizeMedicalSearch(e.target.value))}
            style={{ paddingRight: '3rem' }}
          />
          {searchTerm && (
            <button
              type="button"
              className="field-toggle"
              onClick={() => setSearchTerm('')}
              aria-label="Borrar la búsqueda"
              style={{ position: 'absolute', right: '0.25rem', top: '50%', transform: 'translateY(-50%)', width: '44px', height: '44px', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="filter-row" role="radiogroup" aria-label="Examen">
          <span className="filter-row-label">Examen</span>
          {EXAM_YEARS.map((y) => {
            const isSelected = selectedYear === y.id;
            return (
              <button
                key={y.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSelectedYear(y.id)}
              >
                {y.short || y.name}
                {y.latest && <span className="chip-tag">Último</span>}
              </button>
            );
          })}
        </div>

        <div className="filter-row" role="radiogroup" aria-label="Área del temario">
          <span className="filter-row-label">Área</span>
          {Object.values(CATEGORIES).map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.shortName}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>
          <span aria-live="polite"><strong style={{ color: 'var(--text-main)' }}>{filteredList.length}</strong> {filteredList.length === 1 ? 'pregunta' : 'preguntas'}</span>
          {hasActiveFilters && (
            <button type="button" className="link-btn" onClick={clearFilters}>
              Quitar filtros
            </button>
          )}
        </div>
      </div>

      {isCloud && isLoadingCloud ? (
        <div className="empty-state" role="status">
          <PulseRadarLoader size={40} color="var(--primary)" />
          <p className="empty-state-title">Cargando el banco IA…</p>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><SearchX size={26} /></span>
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
        <>
          <div className="result-list">
            {filteredList.slice(0, visibleCount).map((q) => {
              const cat = CATEGORIES[q.category] || CATEGORIES.all;
              const isSaved = !!savedQuestions[q.id];

              return (
                <div
                  key={q.id}
                  className="result-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveQuestionModal(q)}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      setActiveQuestionModal(q);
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
                      <span>{sourceLabel(q)}</span>
                    </div>
                    <p className="result-card-question">{q.question}</p>
                    <p className="result-card-key">
                      Clave {q.correctAnswer}: {q.options[q.correctAnswer]}
                    </p>
                  </div>

                  <div className="result-card-tools" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`tool-icon-btn ${isSaved ? 'saved' : ''}`}
                      onClick={() => onToggleSave(q)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
                      title={isSaved ? 'Quitar de guardadas' : 'Guardar pregunta'}
                    >
                      <Bookmark size={16} />
                    </button>
                    <button
                      type="button"
                      className="tool-icon-btn hide-on-mobile"
                      onClick={() => setActiveQuestionModal(q)}
                      aria-label="Ver la pregunta completa"
                      title="Ver la pregunta completa"
                    >
                      <Eye size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {remaining > 0 && (
            <div className="result-more">
              <button type="button" className="btn-secondary" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
                Mostrar {Math.min(PAGE_SIZE, remaining)} más
              </button>
              <span>Quedan {remaining}</span>
            </div>
          )}
        </>
      )}

      {activeQuestionModal && (() => {
        const mq = activeQuestionModal;
        const mcat = CATEGORIES[mq.category] || CATEGORIES.all;
        const mExplanation = mq.explanation && !TRIVIAL_EXPLANATION.test(mq.explanation.trim()) ? mq.explanation : '';
        const mPearl = mq.pearl && mq.pearl !== mq.explanation ? mq.pearl : '';
        const mSaved = !!savedQuestions[mq.id];
        const hasNotes = mq.whyThisQuestion || mExplanation || mPearl || mq.references || !isOfficial(mq);

        return (
          <div className="modal-backdrop" onClick={() => setActiveQuestionModal(null)}>
            <div
              className="modal-content finder-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="finder-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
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
                      <Bookmark size={17} />
                    </button>
                    <button
                      type="button"
                      className="tool-icon-btn"
                      onClick={() => setActiveQuestionModal(null)}
                      aria-label="Cerrar"
                      title="Cerrar (Esc)"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              </div>

              <h2 id="finder-modal-title" className="question-stem" style={{ fontSize: `calc(${fontSize || 1}rem * 1.07)` }}>
                {mq.question}
              </h2>

              <div className="options-list" role="list">
                {Object.entries(mq.options).map(([letter, text]) => {
                  const isKey = letter === mq.correctAnswer;
                  return (
                    <div key={letter} role="listitem" className={`option-item ${isKey ? 'correct' : ''}`} style={{ cursor: 'default' }}>
                      <span className="option-letter">{letter}</span>
                      <span className="option-text">{text}</span>
                      {isKey && (
                        <span className="option-status">
                          <CheckCircle2 size={18} />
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
                        <Target size={15} />
                        <span>Por qué importa en el SERUMS</span>
                      </div>
                      <p className="feedback-body">{mq.whyThisQuestion}</p>
                    </div>
                  )}
                  {mExplanation && (
                    <div className="feedback-block">
                      <div className="feedback-title">
                        <BookOpen size={15} />
                        <span>{isOfficial(mq) ? 'Comentario' : 'Justificación clínica y normativa'}</span>
                      </div>
                      <ExplanationContent text={mExplanation} />
                    </div>
                  )}
                  {mPearl && (
                    <div className="feedback-block">
                      <div className="feedback-title" style={{ color: 'var(--warning)' }}>
                        <Sparkles size={15} />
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
          </div>
        );
      })()}
    </div>
  );
}
