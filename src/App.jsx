import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { NavigationBar } from './components/NavigationBar';
import { ExamSimulator } from './components/ExamSimulator/ExamSimulator';
import { TutorMode } from './components/TutorMode/TutorMode';
import { Flashcards } from './components/Flashcards/Flashcards';
import { MistakeBank } from './components/MistakeBank/MistakeBank';
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard';
import { QuestionFinder } from './components/QuestionFinder/QuestionFinder';
import { ExportModal } from './components/ExportModal/ExportModal';
import { DocsModal } from './components/DocsModal/DocsModal';
import { AuthModal } from './components/Auth/AuthModal';
import { AuthGate } from './components/Auth/AuthGate';
import { AiExamGenerator } from './components/AiExamGenerator/AiExamGenerator';
import { AcademiesRanking } from './components/AcademiesRanking/AcademiesRanking';
import { HomeDashboard } from './components/HomeDashboard/HomeDashboard';
import { QUESTIONS_DATA } from './data/questionsData';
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

export function App() {
  // Autenticación de Usuario (Supabase Auth / Google OAuth)
  const { user, loading: authLoading, isAuthenticated, isAdmin } = useAuth();

  // Tema y Accesibilidad
  // v2: el rediseño arranca en el tema claro; el oscuro sigue a un clic
  const [theme, setTheme] = useLocalStorage('serums_theme_v2', 'light');
  const [fontSize, setFontSize] = useLocalStorage('serums_font_size', 1.05);

  // Navegacion y Seleccion de Modulos
  // Al iniciar sesión se entra al panel de inicio
  const [activeTab, setActiveTab] = useState('home');
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState('2026-II');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [customAiExam, setCustomAiExam] = useState(null);
  const [aiAutoStart, setAiAutoStart] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // La app está enfocada en Medicina Humana: banco oficial y prompts de IA de medicina
  const career = CAREERS.medicina;
  const careerId = career.id;

  // Datos Persistentes del Medico
  const [savedQuestions, setSavedQuestions] = useLocalStorage('serums_saved_q', {});
  const [mistakes, setMistakes] = useLocalStorage('serums_mistakes', []);
  const [examHistory, setExamHistory] = useLocalStorage('serums_history', []);

  // Sincronizar atributo data-theme en el elemento raiz HTML
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Cargar y sincronizar datos del médico desde Supabase Cloud al iniciar sesión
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

  const handleIncreaseFontSize = () => {
    setFontSize((prev) => Math.min(prev + 0.08, 1.4));
  };

  const handleDecreaseFontSize = () => {
    setFontSize((prev) => Math.max(prev - 0.08, 0.85));
  };

  // Alternar guardado de pregunta destacada y sincronizar con Supabase Cloud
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

  // Record Mistakes from exam completion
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
    window.scrollTo({ top: 0 });
    setActiveTab('exam');
  };

  // Banco oficial de Medicina Humana (2024-II a 2026-II)
  const careerQuestions = useMemo(
    () => QUESTIONS_DATA.filter((q) => (q.career || 'medicina') === careerId),
    [careerId]
  );

  // Preguntas oficiales del proceso elegido (tutor y flashcards)
  const yearQuestions = useMemo(() => {
    if (selectedYear === 'all') return careerQuestions;
    return careerQuestions.filter((q) => q.year === selectedYear);
  }, [selectedYear, careerQuestions]);

  // El simulacro puede usar un reto generado con IA en lugar del examen oficial
  const isCustomExam = Boolean(customAiExam && customAiExam.length > 0);
  const examQuestions = isCustomExam ? customAiExam : yearQuestions;

  // Pantalla de carga mientras se verifica la sesión en Supabase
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

  // En desarrollo, /?preview=login muestra la pantalla de acceso sin cerrar la sesión
  const isLoginPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === 'login';

  // Si no está autenticado, exigir inicio de sesión / creación de cuenta
  if (!isAuthenticated || isLoginPreview) {
    return <AuthGate />;
  }

  const handleToggleDocs = () => setIsDocsOpen((open) => !open);
  const handleCloseDocs = () => setIsDocsOpen(false);

  const goToTab = (tab) => {
    if (tab !== activeTab) window.scrollTo({ top: 0 });
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const handleSelectYear = (yr) => {
    setCustomAiExam(null);
    setSelectedYear(yr);
  };

  // Desde el inicio: abrir el simulacro con ese examen oficial ya elegido
  const handleStartOfficialExam = (yr) => {
    handleSelectYear(yr);
    goToTab('exam');
  };

  // Desde el inicio: abrir el Generador IA con el tema propuesto y empezar a generar
  const handleGenerateWithAi = (topic) => {
    try {
      localStorage.setItem('serums_ai_topic', JSON.stringify(topic || ''));
    } catch {
      // sin almacenamiento local: el generador abre con su tema anterior
    }
    setAiAutoStart(Date.now());
    goToTab('ai');
  };

  return (
    <CareerContext.Provider value={career}>
    <div className="app-container">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenExport={() => setShowExportModal(true)}
        onOpenDocs={handleToggleDocs}
        isDocsActive={isDocsOpen}
        onOpenAuthModal={() => setShowAuthModal(true)}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        career={career}
        onGoHome={() => {
          setIsDocsOpen(false);
          goToTab('home');
        }}
      />

      <NavigationBar
        activeTab={activeTab}
        onSelectTab={goToTab}
        mistakesCount={mistakes.length}
        savedCount={Object.keys(savedQuestions).length}
        isMobileMenuOpen={isMobileMenuOpen}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        bankCount={careerQuestions.length}
        career={career}
        onOpenDocs={() => setIsDocsOpen(true)}
      />

      <main id="contenido" className={`content-wrapper ${activeTab === 'ai' || activeTab === 'home' ? 'is-fit' : ''}`}>
        {/* El simulacro queda montado al cambiar de módulo: no se pierden respuestas ni el cronómetro */}
        <div className="view-enter" hidden={activeTab !== 'exam'}>
          <ExamSimulator
            key={isCustomExam ? 'custom-ai-exam' : selectedYear}
            isActive={activeTab === 'exam' && !isDocsOpen}
            isCustomExam={isCustomExam}
            questions={examQuestions}
            savedQuestions={savedQuestions}
            onToggleSave={handleToggleSave}
            onRecordMistakes={handleRecordMistakes}
            onSaveExamHistory={handleSaveExamHistory}
            fontSize={fontSize}
            onSwitchToTutor={() => setActiveTab('tutor')}
            selectedYear={selectedYear}
            onSelectYear={handleSelectYear}
          />
        </div>

        {activeTab !== 'exam' && (
          <div className="view-enter" key={activeTab}>
            {activeTab === 'home' && (
              <HomeDashboard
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
              <TutorMode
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
              <AiExamGenerator
                onStartCustomExam={handleStartCustomExam}
                onSaveQuestionToBank={handleToggleSave}
                savedQuestions={savedQuestions}
                onToggleSave={handleToggleSave}
                fontSize={fontSize}
                autoStart={aiAutoStart}
              />
            )}

            {activeTab === 'flashcards' && (
              <Flashcards
                questions={yearQuestions}
                selectedYear={selectedYear}
                onSelectYear={handleSelectYear}
              />
            )}

            {activeTab === 'mistakes' && (
              <MistakeBank
                mistakes={mistakes}
                onClearMistakes={handleClearMistakes}
                onRemoveMistake={handleRemoveMistake}
                savedQuestions={savedQuestions}
                onToggleSave={handleToggleSave}
                fontSize={fontSize}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsDashboard
                examHistory={examHistory}
                mistakesCount={mistakes.length}
                savedCount={Object.keys(savedQuestions).length}
              />
            )}

            {activeTab === 'search' && (
              <QuestionFinder
                allQuestions={careerQuestions}
                careerId={careerId}
                savedQuestions={savedQuestions}
                onToggleSave={handleToggleSave}
                fontSize={fontSize}
              />
            )}

            {activeTab === 'academies' && (
              <AcademiesRanking />
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <span>© {new Date().getFullYear()} CODESOFT SERUMS</span>
        <span>Elaborado por <strong>Dagner Aníbal Chumán Lluen</strong>, Ingeniero de Sistemas Full Stack</span>
      </footer>

      <DocsModal
        isOpen={isDocsOpen}
        onClose={handleCloseDocs}
        showTechnical={isAdmin || import.meta.env.DEV}
        onGoToTab={(tab) => {
          setIsDocsOpen(false);
          goToTab(tab);
        }}
      />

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

    </div>
    </CareerContext.Provider>
  );
}

export default App;
