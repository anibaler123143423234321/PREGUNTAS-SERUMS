import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sparkles, RefreshCw, Key, Layers, Zap, Lightbulb, Clock, Target, ShieldCheck, Flame, Cloud, Check, AlertCircle, FileText, Image, Trash2, X, Download, Ellipsis } from 'lucide-react';
import { toPng } from 'html-to-image';
import { CATEGORIES } from '../data/categories';
import { generateSingleQuestion, generateExamBatch, getAiProviderLabel, AI_KEY_STORAGE, DEFAULT_API_KEY, getAiActivity, subscribeAiActivity } from '../services/aiService';
import {
  buildPrefetchKey,
  discardPrefetch,
  getPendingPrefetch,
  getPrefetchState,
  requestPrefetch,
  subscribePrefetch,
  takePrefetched
} from '../services/aiPrefetch';
import { SERUMS_PEARLS_BY_CATEGORY } from '../data/serumsPearls';
import { ALL_TOPIC_SUGGESTIONS } from '../data/normasClave';
import {
  saveAiQuestionToCloud,
  getActiveSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
  isSupabaseConfigured
} from '../services/supabaseClient';
import { QuestionCard } from '../components/ExamSimulator/QuestionCard';
import { DocsModal } from '../components/DocsModal/DocsModal';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { PulseRadarLoader } from '../components/Common/AnimatedIcons';
import { useCareer } from '../context/CareerContext';

const SHARED_CATEGORY_IDS = ['all', 'salud_publica', 'gestion_aps', 'etica_legal'];

let lastHandledAutoStart = 0;

const DIFFICULTY_OPTIONS = [
  { id: 'standard', label: 'Estándar MINSA', short: 'Estándar', icon: Target },
  { id: 'high', label: 'Alta rentabilidad', short: 'Alta rent.', icon: Flame },
  { id: 'normative', label: 'Normativa NTS', short: 'Normas NTS', icon: ShieldCheck }
];

const QUICK_TOPICS_MEDICINA = [
  { label: 'HTA · GT 006', topic: 'Hipertensión arterial en primer nivel según GT 006 INS y HEARTS' },
  { label: 'DM2 · HEARTS', topic: 'Diabetes mellitus tipo 2 y manejo escalonado HEARTS' },
  { label: 'Vacunas · NTS 246', topic: 'Esquema nacional de vacunación NTS 246 y VRS en gestantes' },
  { label: 'Anemia · NTS 213', topic: 'Anemia en niños y gestantes NTS 213 con ajuste por altitud' },
  { label: 'Dengue · NTS 211', topic: 'Dengue con signos de alarma y manejo clínico NTS 211' },
  { label: 'TB · NTS 221', topic: 'Tuberculosis sensible esquema 2(HREZ)/4(HR) NTS 221' }
];

export function AiGeneratorPage({
  onStartCustomExam,
  savedQuestions,
  onToggleSave,
  fontSize,
  autoStart = 0
}) {
  const career = useCareer();
  const isMedicine = career.id === 'medicina';

  const [apiKey, setApiKey] = useLocalStorage(AI_KEY_STORAGE, '');
  const activeKey = String(apiKey || '').trim() || DEFAULT_API_KEY;
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const questionCardRef = useRef(null);

  const initialCreds = getActiveSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(initialCreds.url);
  const [supabaseKey, setSupabaseKey] = useState(initialCreds.anonKey);
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [supabaseTestResult, setSupabaseTestResult] = useState(null);
  const [isCloudEnabled, setIsCloudEnabled] = useState(isSupabaseConfigured());
  const [cloudSyncStatus, setCloudSyncStatus] = useState(null);

  const [singleCategory, setSingleCategory] = useLocalStorage('serums_ai_category', 'all');
  const [singleDifficulty, setSingleDifficulty] = useLocalStorage('serums_ai_difficulty', 'standard');
  const [customTopic, setCustomTopic] = useLocalStorage('serums_ai_topic', '');
  const [isLoadingSingle, setIsLoadingSingle] = useState(false);
  const [questionsHistory, setQuestionsHistory] = useLocalStorage('serums_ai_history', []);
  const [currentIndex, setCurrentIndex] = useLocalStorage('serums_ai_current_idx', 0);
  const [userAnswersMap, setUserAnswersMap] = useLocalStorage('serums_ai_user_answers', {});
  const [singleError, setSingleError] = useState('');

  const visibleCategories = useMemo(
    () => Object.values(CATEGORIES).filter((c) => isMedicine || SHARED_CATEGORY_IDS.includes(c.id)),
    [isMedicine]
  );
  const activeCategory = visibleCategories.some((c) => c.id === singleCategory) ? singleCategory : 'all';
  const topicPills = isMedicine ? ALL_TOPIC_SUGGESTIONS : career.topics;
  const quickTopicShortcuts = isMedicine ? QUICK_TOPICS_MEDICINA : (career.topics || []).slice(0, 6);

  const handleSaveSupabaseConfig = () => {
    saveSupabaseCredentials(supabaseUrl, supabaseKey);
    setIsCloudEnabled(isSupabaseConfigured());
    setShowKeyConfig(false);
  };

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

  const [isGeneratingMini, setIsGeneratingMini] = useState(false);

  const activePearlsList = useMemo(() => {
    return SERUMS_PEARLS_BY_CATEGORY[activeCategory] || SERUMS_PEARLS_BY_CATEGORY.all;
  }, [activeCategory]);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    let intervalTimer = null;
    let tipTimer = null;

    if (isLoadingSingle || isGeneratingMini) {
      setElapsedSeconds(0);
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

  const showNewQuestion = async (q) => {
    setQuestionsHistory((prev) => {
      const nextList = [...prev, q];
      setCurrentIndex(nextList.length - 1);
      return nextList;
    });

    if (getPrefetchState().status === 'error') discardPrefetch();

    if (isSupabaseConfigured()) {
      setCloudSyncStatus('saving');
      const res = await saveAiQuestionToCloud(q);
      setCloudSyncStatus(res.success ? 'saved' : 'error');
    }
  };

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

  useEffect(() => {
    if (!autoStart || autoStart === lastHandledAutoStart) return;
    lastHandledAutoStart = autoStart;
    handleGenerateNextQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const isAtLastQuestion = questionsHistory.length > 0 && currentIndex === questionsHistory.length - 1;
  useEffect(() => {
    if (!isAtLastQuestion || isLoadingSingle || isGeneratingMini) return undefined;
    const current = getPrefetchState();
    if (current.key === prefetchKey && current.status !== 'idle') return undefined;
    const timer = setTimeout(() => requestPrefetch(generationParams), 900);
    return () => clearTimeout(timer);
  }, [isAtLastQuestion, isLoadingSingle, isGeneratingMini, prefetchKey, prefetch.status, generationParams]);

  const handleNext = () => {
    if (currentIndex < questionsHistory.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleGenerateNextQuestion();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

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

  const handleDownloadPng = async () => {
    if (!questionCardRef.current) return;
    try {
      setIsExportingPng(true);
      const dataUrl = await toPng(questionCardRef.current, {
        cacheBust: true,
        backgroundColor: getComputedStyle(document.body).backgroundColor || '#ffffff',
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

  const handleClearQuestion = () => {
    if (window.confirm('¿Deseas limpiar y cerrar la pregunta actual de la pantalla?')) {
      setQuestionsHistory([]);
      setCurrentIndex(0);
      setUserAnswersMap({});
    }
  };

  const handleGenerateMiniChallenge = async () => {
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
      if (questions.length > 0 && onStartCustomExam) {
        onStartCustomExam(questions);
      }
    } catch (err) {
      setSingleError(err.message || 'Error al generar el mini-reto con IA.');
    } finally {
      setIsGeneratingMini(false);
    }
  };

  const moreMenuRef = useRef(null);
  const isBusy = isLoadingSingle || isGeneratingMini;
  const currentQuestion = questionsHistory[currentIndex] || null;
  const isGroqProvider = !activeKey || activeKey.startsWith('gsk_');

  useEffect(() => {
    if (!showKeyConfig) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowKeyConfig(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showKeyConfig]);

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

  const revealFeedback = () => {
    requestAnimationFrame(() => {
      const body = questionCardRef.current?.querySelector('.question-card-body');
      const panel = body?.querySelector('.feedback-panel');
      if (!body || !panel) return;
      const offset = panel.getBoundingClientRect().top - body.getBoundingClientRect().top;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      body.scrollTo({ top: body.scrollTop + offset - 14, behavior: reduce ? 'auto' : 'smooth' });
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
    <div className="ws-split ai-workspace" id="ai-exam-generator-view">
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

      {/* RAIL IZQUIERDO DE CONFIGURACIÓN */}
      <form
        className="ws-rail ai-rail"
        aria-label="Opciones del generador IA"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isBusy) handleGenerateNextQuestion();
        }}
      >
        <div className="ws-rail-head">
          <div className="ws-rail-title-row">
            <span className="ws-kicker">Casos clínicos RAG</span>
            <div className="ai-head-tools">
              <span className={`ai-provider ${isGroqProvider ? 'is-groq' : ''}`} title="Motor de IA en uso">
                <Zap size={11} />
                <span>{getAiProviderLabel(activeKey)}</span>
              </span>
              {isCloudEnabled && cloudStatusLabel && (
                <span className={`ai-cloud-dot is-${cloudSyncStatus}`} role="status" title={cloudStatusLabel} aria-label={cloudStatusLabel}>
                  {cloudSyncStatus === 'saving' && <RefreshCw size={13} className="animate-spin" />}
                  {cloudSyncStatus === 'saved' && <Cloud size={13} />}
                  {cloudSyncStatus === 'error' && <AlertCircle size={13} />}
                </span>
              )}
              <details className="ai-more" ref={moreMenuRef}>
                <summary className="ai-more-btn" aria-label="Más opciones" title="Más opciones">
                  <Ellipsis size={16} />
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
          </div>
          <h1 className="ws-rail-title">Generador IA</h1>
        </div>

        <div className="ws-rail-scroll">
          <section className="ws-rail-section">
            <label className="ws-rail-label" htmlFor="ai-topic-input">Tema específico (opcional)</label>
            <div className="ai-topic-field">
              <input
                id="ai-topic-input"
                type="text"
                className="ws-text-input ai-topic-input"
                list="ai-topic-suggestions"
                placeholder="Ej. anemia en gestantes, HTA…"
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
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="ai-quick-tags" aria-label="Normas frecuentes">
              {quickTopicShortcuts.map((item) => {
                const isPicked = customTopic === item.topic;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`ai-quick-tag ${isPicked ? 'is-active' : ''}`}
                    onClick={() => setCustomTopic(isPicked ? '' : item.topic)}
                    disabled={isBusy}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="ws-rail-section">
            <span className="ws-rail-label">Área del temario</span>
            <div className="ws-seg-grid" role="radiogroup" aria-label="Área del temario">
              {visibleCategories.map((c) => {
                const isSelected = activeCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`ws-seg-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSingleCategory(c.id)}
                    disabled={isBusy}
                  >
                    <span>{c.shortName || c.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="ws-rail-section">
            <span className="ws-rail-label">Enfoque clínico</span>
            <div className="ws-seg-row" role="radiogroup" aria-label="Nivel de las preguntas">
              {DIFFICULTY_OPTIONS.map((d) => {
                const isSelected = singleDifficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`ws-seg-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSingleDifficulty(d.id)}
                    disabled={isBusy}
                    title={d.label}
                  >
                    <span>{d.short}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="ws-rail-footer">
          <button
            id="btn-generate-ai-single"
            type="submit"
            className="btn-primary ws-rail-cta"
            disabled={isBusy}
          >
            {isLoadingSingle ? (
              <>
                <PulseRadarLoader size={15} color="currentColor" />
                <span>{cooldownLeft > 0 ? `En ${cooldownLeft}s…` : `Redactando… ${elapsedSeconds}s`}</span>
              </>
            ) : (
              <>
                <Sparkles size={15} />
                <span>Generar pregunta</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-secondary ws-rail-cta-sec"
            onClick={handleGenerateMiniChallenge}
            disabled={isBusy}
            title="Mini reto: 2 preguntas en el simulacro"
          >
            {isGeneratingMini ? (
              <>
                <PulseRadarLoader size={14} color="var(--primary)" />
                <span>Armando mini reto…</span>
              </>
            ) : (
              <>
                <Layers size={14} />
                <span>Mini reto (2 preg.)</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ESCENARIO DERECHO DE LA PREGUNTA */}
      <section className="ws-stage ai-stage" aria-label="Pregunta generada">
        {isBusy && (
          <div className={`ai-status-card ${currentQuestion ? '' : 'is-standalone'}`} role="status">
            <div className="ai-status-top">
              <span className="ai-status-title">
                <Zap size={16} className="animate-pulse" />
                <span>
                  {cooldownLeft > 0
                    ? `Pausa de Groq: ${isGeneratingMini ? 'el mini reto' : 'tu pregunta'} se pedirá en ${cooldownLeft}s`
                    : isGeneratingMini
                      ? 'La IA está armando tu mini reto…'
                      : `Redactando caso clínico de ${career.shortName} con citas MINSA/INS…`}
                </span>
              </span>
              <span className="ai-status-time">
                <Clock size={13} />
                <span>{cooldownLeft > 0 ? `${cooldownLeft}s` : `${elapsedSeconds}s`}</span>
              </span>
            </div>
            {cooldownLeft > 0 && (
              <p className="ai-status-note">
                El plan gratuito de Groq admite una solicitud por intervalo. Mientras lees, la app prepara la siguiente por ti.
              </p>
            )}
            <p className="ai-status-pearl">
              <Lightbulb size={15} />
              <span><strong>Perla SERUMS: </strong>{activePearlsList[tipIndex % activePearlsList.length]}</span>
            </p>
          </div>
        )}

        {singleError && (
          <div className="ai-error-card" role="alert">
            <div className="ai-error-text">
              <AlertCircle size={16} />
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
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {currentQuestion ? (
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
        ) : (
          !isBusy && (
            <div className="ai-empty">
              <div className="ai-empty-icon">
                <Sparkles size={24} />
              </div>
              <h2 className="ai-empty-title">Casos clínicos SERUMS con citas por página PDF</h2>
              <p className="ai-empty-text">
                Selecciona un tema o área en el panel izquierdo y pulsa <strong>Generar pregunta</strong>. Cada caso se ubica en un establecimiento I-1 a I-4 del Perú con respaldo normativo verificable.
              </p>

              <div className="ai-empty-features">
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title"><ShieldCheck size={15} /> 15 normas MINSA e INS</span>
                  <p>GT 006 HTA, HEARTS DM2, NTS 246 vacunas, anemia, dengue, salud materna y TB.</p>
                </div>
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title is-success"><Zap size={15} /> Justificación y descarte</span>
                  <p>Explica la clave correcta y por qué se descartan las otras tres alternativas.</p>
                </div>
                <div className="ai-empty-feature">
                  <span className="ai-empty-feature-title"><Cloud size={15} /> Guardado automático</span>
                  <p>Exporta en TXT, PNG o JSON y conserva tu sesión sincronizada en tu cuenta.</p>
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

export default AiGeneratorPage;
