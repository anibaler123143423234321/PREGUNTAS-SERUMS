import React, { useState, useEffect } from 'react';
import { Play, BookOpen, Check } from 'lucide-react';
import { EXAM_YEARS } from '../../data/categories';
import { ExamHeader } from './ExamHeader';
import { QuestionCard } from './QuestionCard';
import { QuestionMatrix } from './QuestionMatrix';
import { ExamResultsModal } from './ExamResultsModal';
import { useTimer } from '../../hooks/useTimer';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { calculateScore } from '../../utils/scoring';

export function ExamSimulator({
  questions,
  savedQuestions,
  onToggleSave,
  onRecordMistakes,
  onSaveExamHistory,
  fontSize,
  onSwitchToTutor,
  selectedYear,
  onSelectYear,
  isActive = true,
  isCustomExam = false
}) {
  const [isExamStarted, setIsExamStarted] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(7200); // 120 min by default
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [examResults, setExamResults] = useState(null);

  // Temporizador inicializado con la duracion seleccionada
  const timer = useTimer(selectedDuration, () => {
    // Finalizacion automatica al expirar el tiempo
    handleFinishExam();
  });

  // Iniciar temporizador al comenzar el examen
  const handleStartExam = () => {
    window.scrollTo({ top: 0 });
    setIsExamStarted(true);
    setUserAnswers({});
    setFlaggedQuestions({});
    setCurrentIndex(0);
    timer.reset(selectedDuration);
    timer.start();
  };

  // Seleccionar opcion de respuesta
  const handleSelectOption = (letter) => {
    if (isReviewMode) return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: letter
    }));
  };

  // Alternar marca de pregunta dudosa
  const handleToggleFlag = () => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setFlaggedQuestions((prev) => {
      const next = { ...prev };
      if (next[currentQ.id]) {
        delete next[currentQ.id];
      } else {
        next[currentQ.id] = true;
      }
      return next;
    });
  };

  // Controladores de navegacion
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // Finalizar examen y calcular nota vigesimal
  const handleFinishExam = () => {
    timer.pause();
    const results = calculateScore(questions, userAnswers);
    setExamResults(results);
    setShowResultsModal(true);

    // Registrar errores en el banco de fallos
    const failedQuestions = questions.filter((q) => {
      const ans = userAnswers[q.id];
      return ans && ans !== q.correctAnswer;
    });
    if (onRecordMistakes && failedQuestions.length > 0) {
      onRecordMistakes(failedQuestions);
    }

    // Guardar en el historial de rendimiento
    if (onSaveExamHistory) {
      onSaveExamHistory({
        date: new Date().toISOString(),
        score: results.vigesimalGrade,
        percentage: results.percentage,
        correctCount: results.correctCount,
        totalQuestions: questions.length,
        timeSpentSeconds: selectedDuration - timer.secondsLeft
      });
    }
  };

  // Restart exam
  const handleRestartExam = () => {
    setUserAnswers({});
    setFlaggedQuestions({});
    setIsReviewMode(false);
    setShowResultsModal(false);
    setExamResults(null);
    setCurrentIndex(0);
    timer.reset(selectedDuration);
    timer.start();
  };

  // Enter review mode
  const handleReviewAnswers = () => {
    setShowResultsModal(false);
    setIsReviewMode(true);
    setCurrentIndex(0);
  };

  // Setup keyboard shortcuts
  useKeyboardShortcuts({
    onSelectOption: handleSelectOption,
    onNext: handleNext,
    onPrev: handlePrev,
    onFlag: handleToggleFlag,
    isEnabled: isActive && isExamStarted && !showResultsModal && !timer.isPaused
  });

  const currentQ = questions[currentIndex];
  const isFlagged = currentQ ? !!flaggedQuestions[currentQ.id] : false;
  const isSaved = currentQ ? !!savedQuestions[currentQ.id] : false;
  const selectedOption = currentQ ? userAnswers[currentQ.id] : null;

  // El banco IA en la nube solo se consulta en el buscador; aquí van los cuadernillos oficiales
  const examOptions = EXAM_YEARS.filter((y) => !y.isCloud);
  const currentExamObj = examOptions.find((y) => y.id === selectedYear) || examOptions[0];
  const pointsPerQuestion = (20 / (questions.length || 100)).toFixed(2);
  const durationOptions = [
    { value: 7200, label: '120 min', note: 'como el examen' },
    { value: 5400, label: '90 min' },
    { value: 10800, label: '180 min' },
    { value: 36000, label: 'Sin límite' }
  ];
  const durationLabel = durationOptions.find((d) => d.value === selectedDuration)?.label || '';

  // Pantalla previa: elegir examen y condiciones
  if (!isExamStarted && !isReviewMode) {
    return (
      <div className="exam-intro-screen">
        <header className="page-head">
          <div>
            <span className="eyebrow">Simulacro</span>
            <h1 className="page-title">Examen SERUMS de Medicina con cronómetro</h1>
            <p className="page-lead">
              Resuelve un cuadernillo oficial completo en las condiciones del examen: 100 preguntas, 120 minutos y nota de 0 a 20 al terminar.
            </p>
          </div>
        </header>

        <div className="exam-intro-grid">
          <section aria-labelledby="exam-pick-title">
            <h2 id="exam-pick-title" className="section-label">
              <span className="step-dot">1</span>
              Elige el examen
            </h2>
            <div className="exam-option-list" role="radiogroup" aria-labelledby="exam-pick-title">
              {examOptions.map((y) => {
                const isSelected = !isCustomExam && selectedYear === y.id;
                return (
                  <button
                    key={y.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`exam-option ${isSelected ? 'is-active' : ''} ${y.latest ? 'is-featured' : ''}`}
                    onClick={() => onSelectYear && onSelectYear(y.id)}
                  >
                    <span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <span className="exam-option-year">{y.name}</span>
                        {y.latest && <span className="latest-badge">Último examen</span>}
                      </span>
                      <span className="exam-option-meta">
                        {y.id === 'all'
                          ? '500 preguntas de los cinco procesos'
                          : y.latest
                            ? '100 preguntas con la clave del cuadernillo oficial del MINSA'
                            : '100 preguntas · clave oficial'}
                      </span>
                    </span>
                    <span className="exam-option-check" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="exam-summary panel-card" aria-labelledby="exam-summary-title">
            <span className="eyebrow">Tu simulacro</span>
            <h2 id="exam-summary-title" className="exam-summary-title">
              {isCustomExam ? 'Reto generado con IA' : currentExamObj.name}
            </h2>
            {isCustomExam && (
              <p style={{ margin: '-0.25rem 0 1rem', fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>
                Casos nuevos del generador IA. Elige un examen de la lista para volver a los oficiales.
              </p>
            )}

            <dl className="fact-rows">
              <div className="fact-row">
                <dt>Preguntas</dt>
                <dd>{questions.length}</dd>
              </div>
              <div className="fact-row">
                <dt>Calificación</dt>
                <dd>0 a 20 · {pointsPerQuestion} por acierto</dd>
              </div>
              <div className="fact-row">
                <dt>Nota de referencia</dt>
                <dd>11.00</dd>
              </div>
            </dl>

            <h3 className="section-label" style={{ fontSize: '1rem' }}>
              <span className="step-dot">2</span>
              Tiempo
            </h3>
            <div className="duration-options" role="radiogroup" aria-label="Tiempo del simulacro">
              {durationOptions.map((dur) => {
                const isSelected = selectedDuration === dur.value;
                return (
                  <button
                    key={dur.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`chip ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedDuration(dur.value)}
                  >
                    {dur.label}
                  </button>
                );
              })}
            </div>
            <p style={{ marginTop: '0.6rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {selectedDuration === 7200 ? 'Mismo tiempo que el examen real.' : selectedDuration === 36000 ? 'Sin cronómetro: para practicar con calma.' : `Tendrás ${durationLabel} para responder.`}
            </p>

            <div style={{ display: 'grid', gap: '0.6rem', marginTop: '1.5rem' }}>
              <button
                id="btn-start-exam"
                type="button"
                className="btn-primary"
                onClick={handleStartExam}
                disabled={questions.length === 0}
                style={{ minHeight: '48px' }}
              >
                <Play size={17} />
                <span>Empezar el simulacro</span>
              </button>
              {onSwitchToTutor && (
                <button type="button" className="btn-secondary" onClick={onSwitchToTutor}>
                  <BookOpen size={17} />
                  <span>Estudiar en modo tutor</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="exam-simulator-view" id="exam-simulator-view">
      <ExamHeader
        formatTime={timer.formatTime}
        secondsLeft={timer.secondsLeft}
        isPaused={timer.isPaused}
        onTogglePause={() => (timer.isPaused ? timer.resume() : timer.pause())}
        answeredCount={Object.keys(userAnswers).length}
        flaggedCount={Object.keys(flaggedQuestions).length}
        totalQuestions={questions.length}
        onFinishExam={handleFinishExam}
        isReviewMode={isReviewMode}
        onRestartExam={handleRestartExam}
      />

      <div className="exam-grid-layout">
        <main>
          {currentQ && (
            <QuestionCard
              question={currentQ}
              currentIndex={currentIndex}
              totalQuestions={questions.length}
              selectedOption={selectedOption}
              onSelectOption={handleSelectOption}
              onNext={handleNext}
              onPrev={handlePrev}
              isFlagged={isFlagged}
              onToggleFlag={handleToggleFlag}
              isSaved={isSaved}
              onToggleSave={() => onToggleSave(currentQ)}
              fontSize={fontSize}
              isReviewMode={isReviewMode}
            />
          )}
        </main>

        <QuestionMatrix
          questions={questions}
          currentIndex={currentIndex}
          onSelectQuestion={(idx) => setCurrentIndex(idx)}
          userAnswers={userAnswers}
          flaggedQuestions={flaggedQuestions}
          isReviewMode={isReviewMode}
        />
      </div>

      {showResultsModal && (
        <ExamResultsModal
          results={examResults}
          onClose={() => setShowResultsModal(false)}
          onReviewAnswers={handleReviewAnswers}
          onRestartExam={handleRestartExam}
        />
      )}
    </div>
  );
}
