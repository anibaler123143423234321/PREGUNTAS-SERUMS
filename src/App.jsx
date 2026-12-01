import React, { lazy, Suspense, useState, useEffect, useMemo } from 'react';
import { AppLayout } from './layouts/AppLayout';
import { AuthPage } from './pages/AuthPage';
import { CAREERS } from './data/careers';
import { CareerContext } from './context/CareerContext';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useAuth } from './hooks/useAuth';
import {
  loadUserDataFromCloud,
  syncSavedQuestionToCloud,
  syncMistakeToCloud,
  syncExamHistoryToCloud
} from './services/userSyncService';
import { EcgHeartbeatLoader } from './components/Common/AnimatedIcons';

// Páginas autenticadas con carga diferida
const HomePage = lazy(() => import('./pages/HomePage'));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage'));
const TutorPage = lazy(() => import('./pages/TutorPage'));
const AiGeneratorPage = lazy(() => import('./pages/AiGeneratorPage'));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage'));
const MistakeBankPage = lazy(() => import('./pages/MistakeBankPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const QuestionFinderPage = lazy(() => import('./pages/QuestionFinderPage'));
const AcademiesPage = lazy(() => import('./pages/AcademiesPage'));

// Modales globales con carga diferida
const ExportModal = lazy(() => import('./components/ExportModal/ExportModal').then((module) => ({ default: module.ExportModal })));
const DocsModal = lazy(() => import('./components/DocsModal/DocsModal').then((module) => ({ default: module.DocsModal })));
const AuthModal = lazy(() => import('./components/Auth/AuthModal').then((module) => ({ default: module.AuthModal })));

export function App() {
  const { user, loading: authLoading, isAuthenticated, isAdmin } = useAuth();
  const isLoginPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === 'login';

  const [theme, setTheme] = useLocalStorage('serums_theme_v2', 'light');
  const [fontSize] = useLocalStorage('serums_font_size', 1.05);

  const [activeTab, setActiveTab] = useState('home');
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState('2026-II');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [customAiExam, setCustomAiExam] = useState(null);
  const [aiAutoStart, setAiAutoStart] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasOpenedExam, setHasOpenedExam] = useState(false);
  const [questionsData, setQuestionsData] = useState(null);
  const [questionsError, setQuestionsError] = useState(false);

  const career = CAREERS.medicina;
  const careerId = career.id;

  const [savedQuestions, setSavedQuestions] = useLocalStorage('serums_saved_q', {});
  const [mistakes, setMistakes] = useLocalStorage('serums_mistakes', []);
  const [examHistory, setExamHistory] = useLocalStorage('serums_history', []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!isAuthenticated || isLoginPreview) return undefined;

    let isMounted = true;
    import('./data/questionsData')
      .then(({ QUESTIONS_DATA: data }) => {
        if (isMounted) setQuestionsData(data);
      })
      .catch((error) => {
        console.error('No se pudo cargar el banco de preguntas:', error);
        if (isMounted) setQuestionsError(true);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isLoginPreview]);

  useEffect(() => {
    if (user?.id) {
      loadUserDataFromCloud(user.id).then(({ savedQuestions: cloudSaved, mistakes: cloudMistakes, examHistory: cloudHistory }) => {
        if (cloudSaved && Object.keys(cloudSaved).length > 0) {
          setSavedQuestions((prev) => ({ ...prev, ...cloudSaved }));
        }
        if (cloudMistakes && cloudMistakes.length > 0) {
          setMistakes((prev) => {
            const map = new Map();
            [...cloudMistakes, ...prev].forEach((m) => map.set(m.id, m));
            return Array.from(map.values());
          });
        }
        if (cloudHistory && cloudHistory.length > 0) {
          setExamHistory((prev) => {
            const map = new Map();
            [...cloudHistory, ...prev].forEach((h) => map.set(h.id || h.date, h));
            return Array.from(map.values());
          });
        }
      }).catch((err) => {
        console.warn('Error al cargar datos desde Supabase:', err);
      });
    }
  }, [user?.id]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSave = (question) => {
    setSavedQuestions((prev) => {
      const next = { ...prev };
      const isSaving = !next[question.id];
      if (!isSaving) {
        delete next[question.id];
      } else {
        next[question.id] = question;
      }

      if (user?.id) {
        syncSavedQuestionToCloud(user.id, question, isSaving);
      }
      return next;
    });
  };

  const handleRecordMistakes = (failedQuestions) => {
    setMistakes((prev) => {
      const existingIds = new Set(prev.map((q) => q.id));
      const newItems = failedQuestions.filter((q) => !existingIds.has(q.id));

      if (user?.id) {
        newItems.forEach((item) => syncMistakeToCloud(user.id, item, true));
      }
      return [...prev, ...newItems];
    });
  };

  const handleRemoveMistake = (qId) => {
    setMistakes((prev) => {
      const target = prev.find((q) => q.id === qId);
      if (user?.id && target) {
        syncMistakeToCloud(user.id, target, false);
      }
      return prev.filter((q) => q.id !== qId);
    });
  };

  const handleClearMistakes = () => {
    if (user?.id) {
      mistakes.forEach((m) => syncMistakeToCloud(user.id, m, false));
    }
    setMistakes([]);
  };

  const handleSaveExamHistory = (record) => {
    setExamHistory((prev) => [...prev, record]);
    if (user?.id) {
      syncExamHistoryToCloud(user.id, record);
    }
  };

  const handleStartCustomExam = (generatedQuestions) => {
    setCustomAiExam(generatedQuestions);
    setHasOpenedExam(true);
    window.scrollTo({ top: 0 });
    setActiveTab('exam');
  };

  const careerQuestions = useMemo(
    () => (questionsData || []).filter((q) => (q.career || 'medicina') === careerId),
    [careerId, questionsData]
  );

  const yearQuestions = useMemo(() => {
    if (selectedYear === 'all') return careerQuestions;
    return careerQuestions.filter((q) => q.year === selectedYear);
  }, [selectedYear, careerQuestions]);

  const isCustomExam = Boolean(customAiExam && customAiExam.length > 0);
  const examQuestions = isCustomExam ? customAiExam : yearQuestions;

  if (authLoading) {
    return (
      <div className="boot-screen">
        <div className="boot-card" role="status">
          <EcgHeartbeatLoader size={44} color="var(--primary)" />
          <p>CODESOFT SERUMS</p>
          <span>Abriendo tu sesión…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || isLoginPreview) {
    return <AuthPage />;
  }

  if (!questionsData) {
    return (
      <div className="boot-screen">
        <div className="boot-card" role={questionsError ? 'alert' : 'status'}>
          <EcgHeartbeatLoader size={44} color="var(--primary)" />
          <p>{questionsError ? 'No se pudo abrir el banco' : 'CODESOFT SERUMS'}</p>
          <span>{questionsError ? 'Recarga la página para intentarlo otra vez.' : 'Preparando preguntas oficiales…'}</span>
        </div>
      </div>
    );
  }

  const handleToggleDocs = () => setIsDocsOpen((open) => !open);
  const handleCloseDocs = () => setIsDocsOpen(false);

  const goToTab = (tab) => {
    if (tab !== activeTab) window.scrollTo({ top: 0 });
    if (tab === 'exam') setHasOpenedExam(true);
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const handleSelectYear = (yr) => {
    setCustomAiExam(null);
    setSelectedYear(yr);
  };

  const handleStartOfficialExam = (yr) => {
    handleSelectYear(yr);
    goToTab('exam');
  };

  const handleGenerateWithAi = (topic) => {
    try {
      localStorage.setItem('serums_ai_topic', JSON.stringify(topic || ''));
    } catch {
      // sin almacenamiento local
    }
    setAiAutoStart(Date.now());
    goToTab('ai');
  };

  const modals = (
    <>
      {isDocsOpen && (
        <DocsModal
          isOpen={isDocsOpen}
          onClose={handleCloseDocs}
          showTechnical={isAdmin || import.meta.env.DEV}
          onGoToTab={(tab) => {
            setIsDocsOpen(false);
            goToTab(tab);
          }}
        />
      )}

      {showExportModal && (
        <ExportModal
          allQuestions={careerQuestions}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </>
  );

  return (
    <CareerContext.Provider value={career}>
      <AppLayout
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenExport={() => setShowExportModal(true)}
        onOpenDocs={handleToggleDocs}
        isDocsOpen={isDocsOpen}
        onOpenAuthModal={() => setShowAuthModal(true)}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        career={career}
        activeTab={activeTab}
        onSelectTab={goToTab}
        onGoHome={() => {
          setIsDocsOpen(false);
          goToTab('home');
        }}
        mistakesCount={mistakes.length}
        savedCount={Object.keys(savedQuestions).length}
        bankCount={careerQuestions.length}
        modals={modals}
      >
        {hasOpenedExam && (
          <div className="view-enter" hidden={activeTab !== 'exam'}>
            <Suspense fallback={<div className="module-loading" role="status">Abriendo simulacro…</div>}>
              <SimulatorPage
                key={isCustomExam ? 'custom-ai-exam' : selectedYear}
                isActive={activeTab === 'exam' && !isDocsOpen}
                isCustomExam={isCustomExam}
                questions={examQuestions}
                savedQuestions={savedQuestions}
                onToggleSave={handleToggleSave}
                onRecordMistakes={handleRecordMistakes}
                onSaveExamHistory={handleSaveExamHistory}
                fontSize={fontSize}
                onSwitchToTutor={() => goToTab('tutor')}
                selectedYear={selectedYear}
                onSelectYear={handleSelectYear}
              />
            </Suspense>
          </div>
        )}

        {activeTab !== 'exam' && (
          <div className="view-enter" key={activeTab}>
            <Suspense fallback={<div className="module-loading" role="status">Cargando módulo…</div>}>
              {activeTab === 'home' && (
                <HomePage
                  examHistory={examHistory}
                  mistakes={mistakes}
                  savedCount={Object.keys(savedQuestions).length}
                  bankCount={careerQuestions.length}
                  onGoToTab={goToTab}
                  onStartOfficialExam={handleStartOfficialExam}
                  onGenerateWithAi={handleGenerateWithAi}
                />
              )}

              {activeTab === 'tutor' && (
                <TutorPage
                  allQuestions={yearQuestions}
                  savedQuestions={savedQuestions}
                  onToggleSave={handleToggleSave}
                  onRecordMistakes={handleRecordMistakes}
                  fontSize={fontSize}
                  selectedYear={selectedYear}
                  onSelectYear={handleSelectYear}
                />
              )}

              {activeTab === 'ai' && (
                <AiGeneratorPage
                  onStartCustomExam={handleStartCustomExam}
                  onSaveQuestionToBank={handleToggleSave}
                  savedQuestions={savedQuestions}
                  onToggleSave={handleToggleSave}
                  fontSize={fontSize}
                  autoStart={aiAutoStart}
                />
              )}

              {activeTab === 'flashcards' && (
                <FlashcardsPage
                  questions={yearQuestions}
                  selectedYear={selectedYear}
                  onSelectYear={handleSelectYear}
                />
              )}

              {activeTab === 'mistakes' && (
                <MistakeBankPage
                  mistakes={mistakes}
                  onClearMistakes={handleClearMistakes}
                  onRemoveMistake={handleRemoveMistake}
                  savedQuestions={savedQuestions}
                  onToggleSave={handleToggleSave}
                  fontSize={fontSize}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsPage
                  examHistory={examHistory}
                  mistakesCount={mistakes.length}
                  savedCount={Object.keys(savedQuestions).length}
                />
              )}

              {activeTab === 'search' && (
                <QuestionFinderPage
                  allQuestions={careerQuestions}
                  careerId={careerId}
                  savedQuestions={savedQuestions}
                  onToggleSave={handleToggleSave}
                  fontSize={fontSize}
                />
              )}

              {activeTab === 'academies' && <AcademiesPage />}
            </Suspense>
          </div>
        )}
      </AppLayout>
    </CareerContext.Provider>
  );
}

export default App;
