import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sparkles, Cpu, RefreshCw, Key, Layers, CheckCircle2, Bookmark, Zap, Lightbulb, Clock, Target, ShieldCheck, Flame, Play, Database, Cloud, Check, AlertCircle, FileText, Image, Trash2, X, Download, Ellipsis } from 'lucide-react';
import { toPng } from 'html-to-image';
import { CATEGORIES } from '../../data/categories';
import { generateSingleQuestion, generateExamBatch, getAiProviderLabel, AI_KEY_STORAGE, DEFAULT_API_KEY, getAiActivity, subscribeAiActivity } from '../../services/aiService';
import {
  buildPrefetchKey,
  discardPrefetch,
  getPendingPrefetch,
  getPrefetchState,
  requestPrefetch,
  subscribePrefetch,
  takePrefetched
} from '../../services/aiPrefetch';
import { SERUMS_PEARLS_BY_CATEGORY } from '../../data/serumsPearls';
import { ALL_TOPIC_SUGGESTIONS } from '../../data/normasClave';
import {
  saveAiQuestionToCloud,
  getActiveSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
  isSupabaseConfigured
} from '../../services/supabaseClient';
import { QuestionCard } from '../ExamSimulator/QuestionCard';
import { DocsModal } from '../DocsModal/DocsModal';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { EcgHeartbeatLoader, NeuralAiLoader, PulseRadarLoader, CloudSyncAnimated } from '../Common/AnimatedIcons';
import { sanitizeInput } from '../../utils/securitySanitizer';
import { useCareer } from '../../context/CareerContext';

// Áreas generales que aplican a todas las carreras (las demás son clínicas de Medicina)
const SHARED_CATEGORY_IDS = ['all', 'salud_publica', 'gestion_aps', 'etica_legal'];

// Última orden de "Generar caso con IA" ya atendida (sobrevive al desmontar la pestaña)
let lastHandledAutoStart = 0;

const DIFFICULTY_OPTIONS = [
  { id: 'standard', label: 'Estándar MINSA', short: 'Estándar', icon: Target },
  { id: 'high', label: 'Alta rentabilidad', short: 'Alta rentabilidad', icon: Flame },
  { id: 'normative', label: 'Normativa NTS', short: 'Normas NTS', icon: ShieldCheck }
];

export function AiExamGenerator({
  onStartCustomExam,
  onSaveQuestionToBank,
  savedQuestions,
  onToggleSave,
  fontSize,
  autoStart = 0
}) {
  const career = useCareer();
  const isMedicine = career.id === 'medicina';

  // Clave propia pegada en "Claves"; si está vacía se usa la del archivo .env
  const [apiKey, setApiKey] = useLocalStorage(AI_KEY_STORAGE, '');
  const activeKey = String(apiKey || '').trim() || DEFAULT_API_KEY;
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const questionCardRef = useRef(null);

  // Supabase Cloud Configuration State
  const initialCreds = getActiveSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(initialCreds.url);
  const [supabaseKey, setSupabaseKey] = useState(initialCreds.anonKey);
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [supabaseTestResult, setSupabaseTestResult] = useState(null);
  const [isCloudEnabled, setIsCloudEnabled] = useState(isSupabaseConfigured());
  const [cloudSyncStatus, setCloudSyncStatus] = useState(null); // 'saving' | 'saved' | 'error'

  // Persistent Single Question Mode State (conservado al cambiar de tab o recargar)
  const [singleCategory, setSingleCategory] = useLocalStorage('serums_ai_category', 'all');
  const [singleDifficulty, setSingleDifficulty] = useLocalStorage('serums_ai_difficulty', 'standard');
  const [customTopic, setCustomTopic] = useLocalStorage('serums_ai_topic', '');
  const [isLoadingSingle, setIsLoadingSingle] = useState(false);
  const [questionsHistory, setQuestionsHistory] = useLocalStorage('serums_ai_history', []);
  const [currentIndex, setCurrentIndex] = useLocalStorage('serums_ai_current_idx', 0);
  const [userAnswersMap, setUserAnswersMap] = useLocalStorage('serums_ai_user_answers', {});
  const [singleError, setSingleError] = useState('');

  // Áreas y temas rápidos según la carrera
  const visibleCategories = useMemo(
    () => Object.values(CATEGORIES).filter((c) => isMedicine || SHARED_CATEGORY_IDS.includes(c.id)),
    [isMedicine]
  );
  const activeCategory = visibleCategories.some((c) => c.id === singleCategory) ? singleCategory : 'all';
  // Medicina: primero las normas con más peso en los exámenes 2026 y luego todo el temario (data/normasClave.js)
  const topicPills = isMedicine ? ALL_TOPIC_SUGGESTIONS : career.topics;

  // Reiniciar historial de preguntas IA
  const handleClearAiSession = () => {
    setQuestionsHistory([]);
    setCurrentIndex(0);
    setUserAnswersMap({});
  };

  // Guardar credenciales de Supabase
  const handleSaveSupabaseConfig = () => {
    saveSupabaseCredentials(supabaseUrl, supabaseKey);
    setIsCloudEnabled(isSupabaseConfigured());
    setShowKeyConfig(false);
  };

  // Probar conexión con Supabase
  const handleTestSupabase = async () => {
    setIsTestingSupabase(true);
    setSupabaseTestResult(null);
    try {
      saveSupabaseCredentials(supabaseUrl, supabaseKey);
      await testSupabaseConnection();
      setSupabaseTestResult({ success: true, message: 'Conexión correcta con la tabla "preguntas_ia".' });
      setIsCloudEnabled(true);
    } catch (err) {
      setSupabaseTestResult({ success: false, message: err.message });
    } finally {
      setIsTestingSupabase(false);
    }
  };

  // Mini-Exam State (Max 2 questions to strictly protect NVIDIA credits)
  const [isGeneratingMini, setIsGeneratingMini] = useState(false);
  const [miniExamQuestions, setMiniExamQuestions] = useState([]);

  // Dynamic Categorized Pearls for Waiting Screen
  const activePearlsList = useMemo(() => {
    return SERUMS_PEARLS_BY_CATEGORY[activeCategory] || SERUMS_PEARLS_BY_CATEGORY.all;
  }, [activeCategory]);

  // Timer & Tip Rotation for Waiting Experience (Randomized start)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    let intervalTimer = null;
    let tipTimer = null;

    if (isLoadingSingle || isGeneratingMini) {
      setElapsedSeconds(0);
      // Pick a random starting tip so it's always different
      setTipIndex(Math.floor(Math.random() * activePearlsList.length));

      intervalTimer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);

      tipTimer = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % activePearlsList.length);
      }, 3500);
    } else {
      setElapsedSeconds(0);
    }

    return () => {
      if (intervalTimer) clearInterval(intervalTimer);
      if (tipTimer) clearInterval(tipTimer);
    };
  }, [isLoadingSingle, isGeneratingMini, activePearlsList]);

  // ---------- Ritmo de Groq y pre-generación de la siguiente pregunta ----------
  // Opciones actuales: la pregunta pre-generada solo se usa si coincide con ellas
  const generationParams = useMemo(() => ({
    category: activeCategory,
    difficulty: singleDifficulty,
    topic: customTopic,
    apiKey: activeKey,
    careerId: career.id
  }), [activeCategory, singleDifficulty, customTopic, activeKey, career.id]);
  const prefetchKey = buildPrefetchKey(generationParams);

  const [prefetch, setPrefetch] = useState(getPrefetchState);
  useEffect(() => subscribePrefetch(setPrefetch), []);

  const [aiActivity, setAiActivity] = useState(getAiActivity);
  useEffect(() => subscribeAiActivity(setAiActivity), []);

  // Reloj de la cuenta regresiva mientras Groq pide esperar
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
  const prefetchMatches = prefetch.key === prefetchKey;
  const isPrefetchReady = prefetchMatches && prefetch.status === 'ready';
  const isPrefetchPending = prefetchMatches && prefetch.status === 'pending';

  // Muestra una pregunta nueva y la guarda en la nube si está configurada
  const showNewQuestion = async (q) => {
    setQuestionsHistory((prev) => {
      const nextList = [...prev, q];
      setCurrentIndex(nextList.length - 1);
      return nextList;
    });

    // Tras un fallo de la pre-generación, la nueva pregunta abre paso a otro intento
    if (getPrefetchState().status === 'error') discardPrefetch();

    if (isSupabaseConfigured()) {
      setCloudSyncStatus('saving');
      const res = await saveAiQuestionToCloud(q);
      setCloudSyncStatus(res.success ? 'saved' : 'error');
    }
  };

  // Siguiente pregunta: la pre-generada si ya está lista; si va en camino, se espera; si no, se pide
  const handleGenerateNextQuestion = async () => {
    setSingleError('');
    setCloudSyncStatus(null);

    const ready = takePrefetched(generationParams);
    if (ready) {
      showNewQuestion(ready);
      return;
    }

    setIsLoadingSingle(true);
    try {
      let q = null;
      const pending = getPendingPrefetch(generationParams);
      if (pending) {
        await pending.catch(() => null);
        q = takePrefetched(generationParams);
      }
      if (!q) {
        discardPrefetch();
        q = await generateSingleQuestion(generationParams);
      }
      setIsLoadingSingle(false);
      await showNewQuestion(q);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setSingleError(err.message || 'Error al generar la pregunta con IA.');
      }
    } finally {
      setIsLoadingSingle(false);
    }
  };

  // "Generar caso con IA" desde el inicio: generar una vez al abrir (cada clic trae una marca nueva)
  useEffect(() => {
    if (!autoStart || autoStart === lastHandledAutoStart) return;
    lastHandledAutoStart = autoStart;
    handleGenerateNextQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // Mientras se lee la última pregunta, preparar UNA más con las mismas opciones.
  // No se reintenta sola tras un error: espera a la próxima pregunta o a un cambio de opciones.
  const isAtLastQuestion = questionsHistory.length > 0 && currentIndex === questionsHistory.length - 1;
  useEffect(() => {
    if (!isAtLastQuestion || isLoadingSingle || isGeneratingMini) return undefined;
    const current = getPrefetchState();
    if (current.key === prefetchKey && current.status !== 'idle') return undefined;
    // Pequeña espera para no pedir con cada letra que se escribe en "Tema"
    const timer = setTimeout(() => requestPrefetch(generationParams), 900);
    return () => clearTimeout(timer);
  }, [isAtLastQuestion, isLoadingSingle, isGeneratingMini, prefetchKey, prefetch.status, generationParams]);

  const handleNext = () => {
    if (currentIndex < questionsHistory.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Generate the next AI question seamlessly
      handleGenerateNextQuestion();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // Descargar la pregunta actual en archivo de texto .txt estructurado
  const handleDownloadTxt = (question) => {
    if (!question) return;
    const opt = question.options || {};
    const txtContent = `================================================================================
CODESOFT SERUMS — PREGUNTA DE PRÁCTICA GENERADA CON IA (${career.name.toUpperCase()})
================================================================================
ÁREA / BLOQUE TEMÁTICO : ${question.category ? question.category.toUpperCase() : 'SALUD PÚBLICA'}
ORIGEN & MOTOR         : ${question.year || 'Generado con IA (Groq LPU)'}
FECHA DE GENERACIÓN    : ${new Date().toLocaleDateString('es-PE')} ${new Date().toLocaleTimeString('es-PE')}

--------------------------------------------------------------------------------
ENUNCIADO / CASO CLÍNICO:
--------------------------------------------------------------------------------
${question.question}

--------------------------------------------------------------------------------
ALTERNATIVAS DE RESPUESTA:
--------------------------------------------------------------------------------
A) ${opt.A || ''}
B) ${opt.B || ''}
C) ${opt.C || ''}
D) ${opt.D || ''}

--------------------------------------------------------------------------------
RESPUESTA CORRECTA:
--------------------------------------------------------------------------------
CLAVE: [ ${question.correctAnswer} ] - ${opt[question.correctAnswer] || ''}

--------------------------------------------------------------------------------
JUSTIFICACIÓN CLÍNICA & NORMATIVA MINSA:
--------------------------------------------------------------------------------
${question.explanation || 'Sin fundamentación clínica.'}

--------------------------------------------------------------------------------
PERLA DE ALTO RENDIMIENTO SERUMS:
--------------------------------------------------------------------------------
${question.pearl || 'Sin perla disponible.'}

REFERENCIAS NORMATIVAS: ${question.references || 'Sin fuente oficial recuperada en el índice local (contrasta con la norma vigente)'}
================================================================================
CODESOFT SERUMS • Pregunta generada con IA: verifica siempre con la NTS vigente
================================================================================
`;
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `pregunta_serums_${question.category || 'ia'}_${Date.now()}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  // Descargar captura en imagen PNG de alta resolución
  const handleDownloadPng = async () => {
    if (!questionCardRef.current) return;
    try {
      setIsExportingPng(true);
      const dataUrl = await toPng(questionCardRef.current, {
        cacheBust: true,
        backgroundColor: getComputedStyle(document.body).backgroundColor || '#f3f1ec',
        pixelRatio: 2
      });
      const link = document.createElement('a');
      link.download = `pregunta_serums_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar imagen PNG:', err);
      alert('No se pudo generar la imagen PNG. Intenta descargar en .txt o .json.');
    } finally {
      setIsExportingPng(false);
    }
  };

  // Limpiar / Cerrar la pregunta de la pantalla
  const handleClearQuestion = () => {
    if (window.confirm('¿Deseas limpiar y cerrar la pregunta actual de la pantalla?')) {
      setQuestionsHistory([]);
      setCurrentIndex(0);
      setUserAnswersMap({});
    }
  };

  // Handle safe Mini Reto generation (Strictly 2 questions to protect free credits)
  const handleGenerateMiniChallenge = async () => {
    // El mini reto tiene prioridad: la pre-generación que aún espera turno se cancela sin gastar petición
    discardPrefetch();
    setIsGeneratingMini(true);
    setSingleError('');
    try {
      const questions = await generateExamBatch({
        totalQuestions: 2,
        category: activeCategory,
        difficulty: singleDifficulty,
        topic: customTopic,
        apiKey: activeKey,
        careerId: career.id
      });
      if (questions.length > 0) {
        setMiniExamQuestions(questions);
        if (onStartCustomExam) {
          onStartCustomExam(questions);
        }
      }
    } catch (err) {
      setSingleError(err.message || 'Error al generar el mini-reto con IA.');
    } finally {
      setIsGeneratingMini(false);
    }
  };

  // Área de la pregunta: en escritorio y tablet tiene su propio scroll para que todo quepa en una pantalla
  const questionScrollRef = useRef(null);
  const moreMenuRef = useRef(null);
  const isBusy = isLoadingSingle || isGeneratingMini;
  const currentQuestion = questionsHistory[currentIndex] || null;
  const isGroqProvider = !activeKey || activeKey.startsWith('gsk_');

  useEffect(() => {
    questionScrollRef.current?.scrollTo({ top: 0 });
  }, [currentIndex, questionsHistory.length]);

  // La ventana de claves se cierra con Esc
  useEffect(() => {
    if (!showKeyConfig) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowKeyConfig(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showKeyConfig]);

  // El menú "Más" se cierra al tocar fuera o con Esc
  useEffect(() => {
    const closeIfOutside = (e) => {
      const menu = moreMenuRef.current;
      if (menu?.open && !menu.contains(e.target)) menu.open = false;
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape' && moreMenuRef.current?.open) moreMenuRef.current.open = false;
    };
    document.addEventListener('mousedown', closeIfOutside);
    document.addEventListener('touchstart', closeIfOutside, { passive: true });
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeIfOutside);
      document.removeEventListener('touchstart', closeIfOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const runMenuAction = (action) => () => {
    if (moreMenuRef.current) moreMenuRef.current.open = false;
    action();
  };

  // Tras responder, acercar la justificación dentro del área con scroll propio
  const revealFeedback = () => {
    requestAnimationFrame(() => {
      const box = questionScrollRef.current;
      if (!box || getComputedStyle(box).overflowY !== 'auto') return;
      const panel = box.querySelector('.feedback-panel');
      if (!panel) return;
      const offset = panel.getBoundingClientRect().top - box.getBoundingClientRect().top;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.scrollTo({ top: box.scrollTop + offset - 16, behavior: reduce ? 'auto' : 'smooth' });
    });
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(questionsHistory, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `preguntas_ia_serums_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // El botón "Siguiente" cuenta cómo va la pregunta que se prepara en segundo plano
  let nextButtonLabel = 'Siguiente';
  if (currentIndex >= questionsHistory.length - 1) {
    if (isPrefetchReady) nextButtonLabel = 'Siguiente pregunta';
    else if (isPrefetchPending && cooldownLeft > 0) nextButtonLabel = `Siguiente en ${cooldownLeft}s`;
    else if (isPrefetchPending) nextButtonLabel = 'Preparando la siguiente…';
    else nextButtonLabel = 'Generar la siguiente';
  }

  const cloudStatusLabel = {
    saving: 'Guardando en la nube…',
    saved: 'Guardada en la nube',
    error: 'No se pudo guardar en la nube'
  }[cloudSyncStatus];

  return (
    <div className="ai-workspace" id="ai-exam-generator-view">

      {/* Claves de IA y Supabase: ventana aparte para no empujar el contenido */}
      {showKeyConfig && (
        <div className="modal-backdrop" onClick={() => setShowKeyConfig(false)}>
          <div
            className="modal-content ai-keys-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-keys-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ai-keys-head">
              <h2 id="ai-keys-title" className="ai-keys-title">
                <Key size={18} />
                <span>Claves de IA y base de datos</span>
              </h2>
              <button type="button" className="tool-icon-btn" onClick={() => setShowKeyConfig(false)} aria-label="Cerrar" title="Cerrar">
                <X size={18} />
              </button>
            </div>

            <div className="ai-keys-section">
              <div className="ai-keys-row">
                <label htmlFor="ai-key-input" className="ai-field-label">1. Clave del motor de IA</label>
                <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="ai-keys-link">
                  Obtener una clave gratis de Groq
                </a>
              </div>
              <input
                id="ai-key-input"
                type="password"
                className="ai-input"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={DEFAULT_API_KEY
                  ? `Déjalo vacío para usar la clave del .env (${getAiProviderLabel(DEFAULT_API_KEY)})`
                  : 'Pega tu clave de Groq (gsk_...), Gemini (AIzaSy...) o NVIDIA (nvapi-...)'}
              />
            </div>

            <div className="ai-keys-section ai-keys-cloud">
              <div className="ai-keys-row">
                <span className="ai-field-label">
                  <Cloud size={15} />
                  <span>2. Base de datos Supabase</span>
                </span>
                <span className="ai-keys-hint">Tabla: preguntas_ia</span>
              </div>

              <div className="ai-keys-grid">
                <div>
                  <label htmlFor="ai-supabase-url" className="ai-keys-sublabel">Project URL</label>
                  <input
                    id="ai-supabase-url"
                    type="text"
                    className="ai-input"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    placeholder="https://xyzcompany.supabase.co"
                  />
                </div>
                <div>
                  <label htmlFor="ai-supabase-key" className="ai-keys-sublabel">Anon public key</label>
                  <input
                    id="ai-supabase-key"
                    type="password"
                    className="ai-input"
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                    placeholder="sb_publishable_... o eyJhbGciOi..."
                  />
                </div>
              </div>

              {supabaseTestResult && (
                <div className={`ai-keys-result ${supabaseTestResult.success ? 'is-ok' : 'is-error'}`}>
                  {supabaseTestResult.success ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>{supabaseTestResult.message}</span>
                </div>
              )}

              <div className="ai-keys-actions-inline">
                <button type="button" className="action-btn-sm" onClick={handleTestSupabase} disabled={isTestingSupabase}>
                  {isTestingSupabase ? <RefreshCw size={13} className="animate-spin" /> : <Cloud size={13} />}
                  <span>Probar la conexión</span>
                </button>
              </div>
            </div>

            <div className="ai-keys-footer">
              <button type="button" className="ai-keys-docs" onClick={() => setShowDocs(true)}>
                Ver cuotas y documentación
              </button>
              <div className="ai-keys-footer-buttons">
                <button type="button" className="btn-secondary" onClick={() => setShowKeyConfig(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn-primary" onClick={handleSaveSupabaseConfig}>
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= CABECERA: las mismas medidas que en Flashcards ================= */}
      <header className="page-head ai-page-head">
        <div>
          <span className="eyebrow">Preguntas nuevas</span>
          <h1 className="page-title">Generador IA</h1>
        </div>
        <div className="ai-head-tools">
          <span className={`ai-provider ${isGroqProvider ? 'is-groq' : ''}`} title="Motor de IA en uso">
            <Zap size={11} />
            <span>{getAiProviderLabel(activeKey)}</span>
          </span>
          {isCloudEnabled && cloudStatusLabel && (
            <span className={`ai-cloud-dot is-${cloudSyncStatus}`} role="status" title={cloudStatusLabel} aria-label={cloudStatusLabel}>
              {cloudSyncStatus === 'saving' && <RefreshCw size={14} className="animate-spin" />}
              {cloudSyncStatus === 'saved' && <Cloud size={14} />}
              {cloudSyncStatus === 'error' && <AlertCircle size={14} />}
            </span>
          )}
          <details className="ai-more" ref={moreMenuRef}>
            <summary className="ai-more-btn" aria-label="Más opciones" title="Más opciones">
              <Ellipsis size={18} />
            </summary>
            <div className="ai-more-menu">
              {currentQuestion && (
                <>
                  <button type="button" className="ai-more-item" onClick={runMenuAction(() => handleDownloadTxt(currentQuestion))}>
                    <FileText size={15} />
                    <span>Descargar en texto (.txt)</span>
                  </button>
                  <button type="button" className="ai-more-item" onClick={runMenuAction(handleDownloadPng)} disabled={isExportingPng}>
                    {isExportingPng ? <RefreshCw size={15} className="animate-spin" /> : <Image size={15} />}
                    <span>Descargar como imagen (.png)</span>
                  </button>
                  <button type="button" className="ai-more-item" onClick={runMenuAction(handleDownloadJson)}>
                    <Download size={15} />
                    <span>Descargar la sesión (.json)</span>
                  </button>
                  <button type="button" className="ai-more-item is-danger" onClick={runMenuAction(handleClearQuestion)} disabled={isBusy}>
                    <Trash2 size={15} />
                    <span>Limpiar ({questionsHistory.length} {questionsHistory.length === 1 ? 'pregunta' : 'preguntas'})</span>
                  </button>
                  <span className="ai-more-sep" aria-hidden="true" />
                </>
              )}
              <button type="button" className="ai-more-item" onClick={runMenuAction(() => setShowKeyConfig(true))}>
                <Key size={15} />
                <span>Claves de IA y base de datos</span>
              </button>
            </div>
          </details>
        </div>
      </header>

      {/* ================= FILTROS: botones (chips) como en Flashcards ================= */}
      <form
        className="tutor-filter-bar ai-filter-bar"
        aria-label="Opciones del generador"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isBusy) handleGenerateNextQuestion();
        }}
      >
        <div className="filter-row filter-row-field ai-topic-row">
          <label className="filter-row-label" htmlFor="ai-topic-input">Tema</label>
          <div className="ai-topic-field">
            <input
              id="ai-topic-input"
              type="text"
              className="filter-input ai-topic-input"
              list="ai-topic-suggestions"
              placeholder="Opcional. Ej. anemia en gestantes"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value.slice(0, 80))}
              disabled={isBusy}
            />
            <datalist id="ai-topic-suggestions">
              {topicPills.map((p, pIdx) => (
                <option key={pIdx} value={p.topic}>{p.label}</option>
              ))}
            </datalist>
            {customTopic && (
              <button type="button" className="ai-topic-clear" onClick={() => setCustomTopic('')} aria-label="Borrar el tema" title="Borrar el tema">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="ai-topic-actions">
            <button
              id="btn-generate-ai-single"
              type="submit"
              className="btn-primary filter-submit ai-generate-btn"
              disabled={isBusy}
            >
            {isLoadingSingle ? (
              <>
                <PulseRadarLoader size={16} color="currentColor" />
                <span>{cooldownLeft > 0 ? `En ${cooldownLeft}s…` : `Redactando… ${elapsedSeconds}s`}</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generar pregunta</span>
              </>
            )}
            </button>
            <button
              type="button"
              className="btn-secondary filter-submit ai-mini-btn"
              onClick={handleGenerateMiniChallenge}
              disabled={isBusy}
              title="Mini reto: 2 preguntas en el simulacro"
              aria-label="Mini reto: 2 preguntas en el simulacro"
            >
            {isGeneratingMini ? (
              <>
                <PulseRadarLoader size={15} color="var(--primary)" />
                <span className="ai-mini-label">Generando…</span>
              </>
            ) : (
              <>
                <Layers size={15} />
                <span className="ai-mini-label">Mini reto</span>
              </>
            )}
            </button>
          </div>
        </div>

        <div className="filter-row" role="radiogroup" aria-label="Área del temario">
          <span className="filter-row-label">Área</span>
          {visibleCategories.map((c) => {
            const isSelected = activeCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSingleCategory(c.id)}
                disabled={isBusy}
              >
                {c.shortName || c.name}
              </button>
            );
          })}
        </div>

        <div className="filter-row" role="radiogroup" aria-label="Nivel de las preguntas">
          <span className="filter-row-label">Nivel</span>
          {DIFFICULTY_OPTIONS.map((d) => {
            const isSelected = singleDifficulty === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`chip ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSingleDifficulty(d.id)}
                disabled={isBusy}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </form>

      {/* ================= ÁREA DE LA PREGUNTA ================= */}
      <section className="ai-stage" aria-label="Pregunta generada">

        {isBusy && (
          <div className={`ai-status-card ${currentQuestion ? '' : 'is-standalone'}`} role="status">
            <div className="ai-status-top">
              <span className="ai-status-title">
                <Zap size={18} className="animate-pulse" />
                <span>
                  {cooldownLeft > 0
                    ? `Pausa de Groq: ${isGeneratingMini ? 'la siguiente pregunta del mini reto' : 'tu pregunta'} se pedirá en ${cooldownLeft}s`
                    : isGeneratingMini
                      ? 'La IA está armando tu mini reto…'
                      : `La IA está redactando tu pregunta de ${career.shortName}…`}
                </span>
              </span>
              <span className="ai-status-time">
                <Clock size={14} />
                <span>{cooldownLeft > 0 ? `${cooldownLeft}s` : `${elapsedSeconds}s`}</span>
              </span>
            </div>
            {cooldownLeft > 0 && (
              <p className="ai-status-note">
                El plan gratuito de Groq admite una pregunta por minuto. Mientras lees, la app prepara la siguiente por ti.
              </p>
            )}
            <p className="ai-status-pearl">
              <Lightbulb size={16} />
              <span><strong>Perla para el examen: </strong>{activePearlsList[tipIndex % activePearlsList.length]}</span>
            </p>
          </div>
        )}

        {singleError && (
          <div className="ai-error-card" role="alert">
            <div className="ai-error-text">
              <AlertCircle size={18} />
              <div>
                <strong>No pudimos generar la pregunta</strong>
                <p>
                  {singleError.includes('<!DOCTYPE') || singleError.includes('404') || singleError.includes('Page not found')
                    ? 'Fallo temporal de conexión con el servidor de IA. Intenta otra vez.'
                    : singleError}
                </p>
              </div>
            </div>
            <button type="button" className="btn-danger ai-error-retry" onClick={handleGenerateNextQuestion} disabled={isBusy}>
              <RefreshCw size={14} />
              <span>Intentar otra vez</span>
            </button>
          </div>
        )}

        {currentQuestion ? (
          <div className="ai-question-scroll" ref={questionScrollRef}>
            {/* Contenedor que se exporta como PNG */}
            <div ref={questionCardRef} className="ai-question-capture">
              <QuestionCard
                question={currentQuestion}
                currentIndex={currentIndex}
                totalQuestions={questionsHistory.length}
                selectedOption={userAnswersMap[currentQuestion.id]}
                onSelectOption={(letter) => {
                  setUserAnswersMap((prev) => ({
                    ...prev,
                    [currentQuestion.id]: letter
                  }));
                  revealFeedback();
                }}
                onNext={handleNext}
                onPrev={handlePrev}
                isFlagged={false}
                onToggleFlag={() => {}}
                isSaved={!!savedQuestions[currentQuestion.id]}
                onToggleSave={() => onToggleSave(currentQuestion)}
                fontSize={fontSize}
                showInstantFeedback={true}
                allowInfiniteNext={true}
                nextButtonLabel={nextButtonLabel}
                isLoadingNext={isLoadingSingle}
              />
            </div>
          </div>
        ) : (
          !isBusy && (
            <div className="ai-empty">
              <div className="ai-empty-icon">
                <Sparkles size={28} />
              </div>
              <h2 className="ai-empty-title">Practica con casos nuevos</h2>
              <p className="ai-empty-text">
                Elige el área arriba y pulsa <strong>Generar pregunta</strong>. Cada caso ocurre en un establecimiento I-1 a I-4 del Perú.
                La IA puede equivocarse: contrasta la respuesta con la NTS vigente.
              </p>

              <div className="ai-empty-features">
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title"><ShieldCheck size={16} /> Basado en las NTS e INS</span>
                  <p>Guías y normas oficiales de HTA, diabetes, vacunas, anemia, dengue, salud materna y TBC.</p>
                </div>
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title is-success"><Zap size={16} /> Lista en segundos</span>
                  <p>Con su justificación y el descarte de las otras alternativas.</p>
                </div>
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title"><Cloud size={16} /> Se guarda en tu cuenta</span>
                  <p>Tus guardadas y errores te esperan en cualquier dispositivo.</p>
                </div>
              </div>
            </div>
          )
        )}
      </section>

      {showDocs && (
        <DocsModal
          isOpen={showDocs}
          onClose={() => setShowDocs(false)}
        />
      )}
    </div>
  );
}
