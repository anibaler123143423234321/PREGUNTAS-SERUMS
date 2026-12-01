import React, { useState } from 'react';
import { Play, BookOpen, Check, Clock, Award, FileCheck2 } from 'lucide-react';
import { EXAM_YEARS } from '../data/categories';
import { ExamHeader } from '../components/ExamSimulator/ExamHeader';
import { QuestionCard } from '../components/ExamSimulator/QuestionCard';
import { QuestionMatrix } from '../components/ExamSimulator/QuestionMatrix';
import { ExamResultsModal } from '../components/ExamSimulator/ExamResultsModal';
import { useTimer } from '../hooks/useTimer';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { calculateScore } from '../utils/scoring';

export function SimulatorPage({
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
  const [selectedDuration, setSelectedDuration] = useState(7200);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [examResults, setExamResults] = useState(null);

  const timer = useTimer(selectedDuration, () => {
    handleFinishExam();
  });

  const handleStartExam = () => {
    window.scrollTo({ top: 0 });
    setIsExamStarted(true);
    setUserAnswers({});
    setFlaggedQuestions({});
    setCurrentIndex(0);
    timer.reset(selectedDuration);
    timer.start();
  };

  const handleSelectOption = (letter) => {
    if (isReviewMode) return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: letter
    }));
  };

  const handleToggleFlag = () => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setFlaggedQuestions((prev) => {
      const next = { ...prev };
      if (next[currentQ.id]) delete next[currentQ.id];
      else next[currentQ.id] = true;
      return next;
    });
  };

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

  const handleFinishExam = () => {
    timer.pause();
    const results = calculateScore(questions, userAnswers);
    setExamResults(results);
    setShowResultsModal(true);

    const failedQuestions = questions.filter((q) => {
      const ans = userAnswers[q.id];
      return ans && ans !== q.correctAnswer;
    });
    if (onRecordMistakes && failedQuestions.length > 0) {
      onRecordMistakes(failedQuestions);
    }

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

  const handleReviewAnswers = () => {
    setShowResultsModal(false);
    setIsReviewMode(true);
    setCurrentIndex(0);
  };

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

  const examOptions = EXAM_YEARS.filter((y) => !y.isCloud);
  const currentExamObj = examOptions.find((y) => y.id === selectedYear) || examOptions[0];
  const pointsPerQuestion = (20 / (questions.length || 100)).toFixed(2);
  const durationOptions = [
    { value: 7200, label: '120 min', note: 'Oficial' },
    { value: 5400, label: '90 min', note: 'Ritmo alto' },
    { value: 10800, label: '180 min', note: 'Extendido' },
    { value: 36000, label: 'Sin límite', note: 'Libre' }
  ];
  const durationLabel = durationOptions.find((d) => d.value === selectedDuration)?.label || '';

  if (!isExamStarted && !isReviewMode) {
    return (
      <div className="sim-intro-workspace" id="exam-intro-screen">
        <header className="sim-intro-bar">
          <div className="sim-intro-title-group">
            <span className="ws-kicker">Simulacro cronometrado</span>
            <h1 className="sim-intro-title">Cuadernillos oficiales SERUMS de Medicina</h1>
          </div>
          <div className="sim-intro-specs" aria-label="Condiciones estándar">
            <span><FileCheck2 size={14} /> 100 preguntas</span>
            <span><Clock size={14} /> 120 minutos</span>
            <span><Award size={14} /> Escala 0–20</span>
          </div>
        </header>

        <div className="exam-intro-grid">
          <section className="panel-card sim-picker-panel" aria-labelledby="exam-pick-title">
            <div className="sim-panel-head">
              <h2 id="exam-pick-title" className="section-label">
                <span className="step-dot">1</span>
                Elige el cuadernillo
              </h2>
              <span className="ws-mono-pill">500 preguntas oficiales</span>
            </div>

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
                    <span className="exam-option-copy">
                      <span className="exam-option-head">
                        <span className="exam-option-year">{y.name}</span>
                        {y.latest && <span className="latest-badge">Último examen</span>}
                      </span>
                      <span className="exam-option-meta">
                        {y.id === 'all'
                          ? '500 preguntas acumuladas (2024-II a 2026-II)'
                          : y.latest
                            ? '100 preguntas con clave oficial del cuadernillo MINSA'
                            : '100 preguntas · clave oficial MINSA'}
                      </span>
                    </span>
                    <span className="exam-option-check" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="exam-summary panel-card" aria-labelledby="exam-summary-title">
            <div className="exam-summary-top">
              <span className="ws-kicker">Configuración activa</span>
              <h2 id="exam-summary-title" className="exam-summary-title">
                {isCustomExam ? 'Reto generado con IA' : currentExamObj.name}
              </h2>
              {isCustomExam && (
                <p className="sim-custom-note">
                  Casos nuevos del generador IA. Selecciona un cuadernillo a la izquierda para volver a los oficiales.
                </p>
              )}
            </div>

            <dl className="fact-rows">
              <div className="fact-row">
                <dt>Preguntas</dt>
                <dd>{questions.length}</dd>
              </div>
              <div className="fact-row">
                <dt>Calificación</dt>
                <dd>0 a 20 · +{pointsPerQuestion}/acierto</dd>
              </div>
              <div className="fact-row">
                <dt>Nota referencial</dt>
                <dd>11.00 / 20.00</dd>
              </div>
            </dl>

            <div className="sim-duration-block">
              <h3 className="section-label">
                <span className="step-dot">2</span>
                Duración del cronómetro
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
                      className={`ws-dur-btn ${isSelected ? 'is-active' : ''}`}
                      onClick={() => setSelectedDuration(dur.value)}
                    >
                      <strong>{dur.label}</strong>
                      <span>{dur.note}</span>
                    </button>
                  );
                })}
              </div>
              <p className="sim-duration-note">
                {selectedDuration === 7200
                  ? 'Mismo tiempo que el examen nacional real.'
                  : selectedDuration === 36000
                    ? 'Práctica libre sin presión de cronómetro.'
                    : `Cronómetro regresivo configurado a ${durationLabel}.`}
              </p>
            </div>

            <div className="sim-cta-stack">
              <button
                id="btn-start-exam"
                type="button"
                className="btn-primary"
                onClick={handleStartExam}
                disabled={questions.length === 0}
              >
                <Play size={16} />
                <span>Empezar el simulacro</span>
              </button>
              {onSwitchToTutor && (
                <button type="button" className="btn-secondary" onClick={onSwitchToTutor}>
                  <BookOpen size={16} />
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
        <div className="ws-stage">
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
        </div>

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

export default SimulatorPage;
