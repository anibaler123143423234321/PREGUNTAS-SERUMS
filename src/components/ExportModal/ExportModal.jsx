import React, { useState, useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { EXAM_YEARS } from '../../data/categories';

const TRIVIAL_EXPLANATION = /^La respuesta correcta es la opción [A-D]\b/;
const PRINTABLE_EXAMS = EXAM_YEARS.filter((y) => !y.isCloud);

export function ExportModal({
  allQuestions,
  onClose
}) {
  const [selectedYear, setSelectedYear] = useState(PRINTABLE_EXAMS[0]?.id || '2026-II');
  const [showAnswers, setShowAnswers] = useState(false);
  const [showPearls, setShowPearls] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const printQuestions = allQuestions.filter((q) => selectedYear === 'all' || q.year === selectedYear);
  const examName = PRINTABLE_EXAMS.find((y) => y.id === selectedYear)?.name || selectedYear;
  const noteFor = (q) => {
    if (q.pearl) return q.pearl;
    if (q.explanation && !TRIVIAL_EXPLANATION.test(q.explanation.trim())) return q.explanation;
    return '';
  };

  return (
    <div className="modal-backdrop export-modal-backdrop" id="export-modal-backdrop" onClick={onClose}>
      <div
        className="modal-content export-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print export-dialog-header">
          <div>
            <h2 id="export-title" className="export-title">Imprimir un examen</h2>
            <p className="export-sub">Arma el cuadernillo de un proceso para resolverlo en papel o guardarlo en PDF.</p>
          </div>
          <button type="button" className="tool-icon-btn" onClick={onClose} aria-label="Cerrar" title="Cerrar (Esc)">
            <X size={18} />
          </button>
        </div>

        <div className="no-print export-config-panel">
          <div className="field export-field">
            <label htmlFor="export-exam-select" className="field-label">Examen</label>
            <select
              id="export-exam-select"
              className="field-input export-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {PRINTABLE_EXAMS.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}{y.latest ? ' (último)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="export-checks">
            <label className="export-check">
              <input
                type="checkbox"
                checked={showAnswers}
                onChange={(e) => {
                  setShowAnswers(e.target.checked);
                  if (!e.target.checked) setShowPearls(false);
                }}
              />
              <span>Marcar la clave de cada pregunta</span>
            </label>
            <label className={`export-check ${!showAnswers ? 'is-disabled' : ''}`}>
              <input
                type="checkbox"
                checked={showPearls}
                onChange={(e) => setShowPearls(e.target.checked)}
                disabled={!showAnswers}
              />
              <span>Agregar perlas y comentarios</span>
            </label>
          </div>

          <button
            id="btn-trigger-print"
            type="button"
            className="btn-primary export-print-btn"
            onClick={() => window.print()}
            disabled={printQuestions.length === 0}
          >
            <Printer size={18} />
            <span>Imprimir o guardar PDF</span>
          </button>
        </div>

        <p className="no-print export-preview-label">
          Vista previa · {printQuestions.length} {printQuestions.length === 1 ? 'pregunta' : 'preguntas'}
        </p>

        <div className="export-preview-scrollable-container">
          <div className="printable-exam-document" id="printable-exam-document">
            <div className="print-header-block">
              <div className="print-institution-title">
                <h2>CODESOFT SERUMS · Simulacro de práctica</h2>
                <h3>Preguntas del examen {examName} de Medicina Humana</h3>
                <h4>Tomadas del cuadernillo oficial publicado por el MINSA</h4>
              </div>
              <div className="print-exam-meta-bar">
                <span><strong>Proceso:</strong> {selectedYear === 'all' ? '2024-II a 2026-II' : selectedYear}</span>
                <span><strong>Preguntas:</strong> {printQuestions.length}</span>
                <span><strong>Tiempo sugerido:</strong> {selectedYear === 'all' ? 'libre' : '120 minutos'}</span>
              </div>
              <div className="print-instructions-box">
                <p>
                  <strong>Indicaciones:</strong> lee cada enunciado y marca una sola alternativa. Resuélvelo sin apuntes ni celular, como el día del examen.
                </p>
              </div>
            </div>

            <div className="print-questions-grid">
              {printQuestions.map((q, idx) => {
                const note = showAnswers && showPearls ? noteFor(q) : '';
                return (
                  <div key={q.id || idx} className="print-question-item">
                    <div className="print-question-stem">
                      <span className="print-q-number">{idx + 1}.</span> {q.question}
                    </div>

                    <div className="print-options-container">
                      {Object.entries(q.options).map(([letter, text]) => {
                        const isCorrect = showAnswers && letter === q.correctAnswer;
                        return (
                          <div key={letter} className={`print-option-row ${isCorrect ? 'is-correct-answer' : ''}`}>
                            <span className="print-option-letter">{letter})</span>
                            <span className="print-option-text">{text}</span>
                            {isCorrect && <span className="print-correct-mark"> (clave)</span>}
                          </div>
                        );
                      })}
                    </div>

                    {note && (
                      <div className="print-pearl-box">
                        <strong>Perla:</strong> {note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {showAnswers && (
              <div className="print-answer-key-section">
                <div className="print-key-header">
                  <h3>Claves</h3>
                  <p>{examName} · Medicina Humana</p>
                </div>
                <div className="print-key-grid">
                  {printQuestions.map((q, idx) => (
                    <div key={q.id || idx} className="print-key-cell">
                      <span className="key-num">{idx + 1}</span>
                      <span className="key-ans">{q.correctAnswer}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="print-document-footer">
              <p>CODESOFT SERUMS · material de práctica, no es un documento oficial del MINSA</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
