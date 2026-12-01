import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { sanitizeInput, isValidEmail } from '../utils/securitySanitizer';

const FALLBACK_PREVIEW = {
  number: 2,
  year: '2026-II',
  page: 1,
  categoryLabel: 'Gestión y APS',
  question: 'El modelo de la Red Integrada de Salud (RIS) tiene 4 dimensiones para su funcionamiento. ¿A qué dimensión corresponde el atributo del primer nivel de atención en salud como puerta de entrada al sistema nacional de salud?',
  options: {
    A: 'Gobernanza',
    B: 'Gestión',
    C: 'Prestación',
    D: 'Financiamiento'
  },
  correctAnswer: 'C',
  citation: 'NTS N.° 021-MINSA/DGSP-V.03 · RM 546-2011 · Cuadernillo 2026-II'
};

function ArrowIcon() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

export function AuthPage() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, authError, loading } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [statusKind, setStatusKind] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [previewQuestion, setPreviewQuestion] = useState(FALLBACK_PREVIEW);

  // Cargar pregunta real del cuadernillo 2026-II en el app-frame de producto
  useEffect(() => {
    let active = true;
    import('../data/questionsData')
      .then(({ QUESTIONS_DATA }) => {
        if (!active) return;
        const found = QUESTIONS_DATA.find((q) => q.id === '2026-II-M-2');
        if (found) {
          setPreviewQuestion({
            ...found,
            categoryLabel: 'Gestión y APS',
            citation: `SERUMS ${found.year} · Pregunta ${found.number} · Pág. PDF ${found.page}`
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Montar scripts de Taste-Skill (nav, entrada del héroe, micro-interacciones y momento word-highlight)
  // después de que React haya pintado la portada semántica en el DOM.
  useEffect(() => {
    document.body.classList.remove('is-app-shell');
    const base = String(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    let cancelled = false;

    const loadKit = async () => {
      if (cancelled) return;
      try {
        await import(/* @vite-ignore */ `${base}assets/system.js`);
        await import(/* @vite-ignore */ `${base}assets/motion/motion.js`);
        await import(/* @vite-ignore */ `${base}assets/layout/layout.js`);
      } catch {
        document.documentElement.classList.add('m-enter-done', 'mo-safe');
      }
    };

    const raf = window.requestAnimationFrame(() => {
      loadKit();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const handleGoogleAuth = async () => {
    setFieldErrors({});
    setStatusMessage('');
    setStatusKind('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      setStatusMessage('No se pudo conectar con Google. Revisa tu conexión e inténtalo otra vez.');
      setStatusKind('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    const cleanEmail = sanitizeInput(email, { maxLength: 100 });
    const cleanName = sanitizeInput(fullName, { maxLength: 80 });

    if (authMode === 'register' && cleanName.length < 2) {
      errors.name = 'Escribe tu nombre completo para registrar la cuenta.';
    }
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      errors.email = 'Escribe un correo válido con @, como medico@ejemplo.com.';
    }
    if (!password || password.length < 6) {
      errors.password = 'Escribe una contraseña de al menos 6 caracteres.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const count = Object.keys(errors).length;
      setStatusMessage(`Revisa ${count === 1 ? 'el campo marcado' : `los ${count} campos marcados`} antes de continuar.`);
      setStatusKind('error');
      const firstId = errors.name ? 'auth-name' : errors.email ? 'auth-email' : 'auth-password';
      document.getElementById(firstId)?.focus();
      return;
    }

    setFieldErrors({});
    setStatusMessage('Verificando credenciales…');
    setStatusKind('');
    setIsSubmitting(true);

    try {
      if (authMode === 'login') {
        const res = await loginWithEmail(cleanEmail, password);
        if (!res?.success) {
          setStatusMessage(res?.error || 'Correo o contraseña incorrectos.');
          setStatusKind('error');
        }
      } else {
        const res = await registerWithEmail(cleanEmail, password, cleanName);
        if (res?.success) {
          setStatusMessage('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.');
          setStatusKind('ok');
          setAuthMode('login');
          setPassword('');
        } else {
          setStatusMessage(res?.error || 'No se pudo crear la cuenta.');
          setStatusKind('error');
        }
      }
    } catch {
      setStatusMessage('No se pudo conectar con el servicio de cuentas.');
      setStatusKind('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'));
    setFieldErrors({});
    setStatusMessage('');
    setStatusKind('');
  };

  return (
    <>
      <header className="nav">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Saltar al contenido</a>
          <a className="nav__logo" href="#top">
            <span className="mark" data-mark="dots" aria-hidden="true" />
            CODESOFT
          </a>

          <nav className="nav__links" aria-label="Principal">
            <div className="nav__item">
              <a className="nav__link" href="#simulador">
                Simulador{' '}
                <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">Práctica</p>
                    <a href="#simulador">Simulacro oficial<span>500 preguntas 2024-II a 2026-II</span></a>
                    <a href="#simulador">Generador IA<span>Casos clínicos citados por PDF</span></a>
                    <a href="#normas">Normas MINSA e INS<span>15 documentos técnicos vigentes</span></a>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">Estudio</p>
                    <a href="#acceso">Banco de errores<span>Repaso de fallos sincronizado</span></a>
                    <a href="#acceso">Flashcards activas<span>Mazo oficial y tarjetas por tema</span></a>
                  </div>
                  <a className="menu-card span-3 start-10" href="#normas">
                    <div className="panel">
                      <img className="frame__img" src="/img/portada-ia.jpg" alt="Médica revisando guías clínicas MINSA en consultorio" loading="lazy" />
                    </div>
                    <span className="t-card">Índice MINSA e INS 2026</span>
                    <span className="t-small muted">GT 006 HTA, HEARTS DM2 y NTS 246</span>
                  </a>
                </div>
              </div>
            </div>
            <div className="nav__item"><a className="nav__link" href="#normas">Normas</a></div>
            <div className="nav__item"><a className="nav__link" href="#acceso">Acceso</a></div>
            <div className="nav__item"><a className="nav__link" href="#top">Inicio</a></div>
          </nav>

          <div className="nav__actions">
            <a className="btn btn--primary" href="#acceso">
              Abrir simulador
              <ArrowIcon />
            </a>
          </div>

          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menú">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        {/* PANTALLA 1: HÉROE SPLIT (Taste-Skill hero-split) */}
        <section className="hero hero--split" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="hero__text span-5">
                <p className="hero__kicker">
                  <span className="dot" aria-hidden="true" />
                  500 preguntas oficiales · 15 normas MINSA e INS
                </p>
                <h1 id="hero-h">Preparación SERUMS de Medicina</h1>
                <p className="hero__lead">
                  Resuelve los cinco cuadernillos oficiales de 2024-II a 2026-II y practica con casos clínicos generados por IA con citas por página PDF.
                </p>
                <div className="btn-row">
                  <a className="btn btn--primary" href="#acceso">
                    Abrir simulador
                    <ArrowIcon />
                  </a>
                  <a className="btn btn--secondary" href="#simulador">Ver simulador</a>
                </div>
              </div>

              <div className="hero__media serums-hero-media span-6 start-7">
                <img
                  src="/img/portada-ia.jpg"
                  alt="Médica peruana preparando casos clínicos SERUMS en consultorio de primer nivel"
                  fetchPriority="high"
                />
                <div className="ly-float">
                  <div className="ly-float__row">
                    <span className="ly-live">SERUMS 2026-II</span>
                    <span>15 PDFs</span>
                  </div>
                  <div className="ly-float__title">NTS 246 · GT 006 · HEARTS</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PANTALLA 2: BANDA OSCURA CON APP-FRAME INTERACTIVO REAL */}
        <section className="section ground-inverse" id="simulador" aria-labelledby="simulador-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="simulador-h">
                Simulador SERUMS 2026-II.{' '}
                <span className="muted">500 preguntas oficiales y generador IA.</span>
              </h2>
            </div>

            <div
              className="serums-appframe"
              role="img"
              aria-label={`Vista del simulador SERUMS ${previewQuestion.year}: pregunta ${previewQuestion.number} de Gestión y APS con clave ${previewQuestion.correctAnswer} marcada y cita oficial`}
            >
              <div className="serums-appframe__rail">
                <div className="serums-appframe__brand">
                  <span className="serums-appframe__dot" aria-hidden="true" />
                  <span>CODESOFT SERUMS</span>
                </div>
                <ul className="serums-appframe__nav">
                  <li className="is-active"><span>Simulacro oficial</span><span className="serums-appframe__badge">500</span></li>
                  <li><span>Generador IA</span><span className="serums-appframe__badge">15 PDFs</span></li>
                  <li><span>Modo tutor</span><span className="serums-appframe__badge">2026-II</span></li>
                  <li><span>Flashcards</span><span className="serums-appframe__badge">Activo</span></li>
                  <li><span>Banco de errores</span><span className="serums-appframe__badge">Nube</span></li>
                </ul>
                <div className="serums-appframe__meta">
                  <span>Examen 2026-II</span>
                  <strong className="serums-appframe__timer">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    01:58:12
                  </strong>
                </div>
              </div>

              <div className="serums-appframe__main">
                <div className="serums-appframe__bar">
                  <span>Pregunta {previewQuestion.number} de 100 · SERUMS {previewQuestion.year}</span>
                  <span className="serums-appframe__pill">{previewQuestion.categoryLabel}</span>
                </div>

                <p className="serums-appframe__stem">{previewQuestion.question}</p>

                <div className="serums-appframe__options">
                  {Object.entries(previewQuestion.options).map(([letter, text]) => {
                    const isKey = letter === previewQuestion.correctAnswer;
                    return (
                      <div key={letter} className={`serums-appframe__opt ${isKey ? 'is-key' : ''}`}>
                        <span className="serums-appframe__letter">{letter}</span>
                        <span>{text}</span>
                        {isKey && (
                          <svg className="serums-appframe__check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="serums-appframe__rationale">
                  <strong>Fundamento clínico y normativo</strong>
                  <p>
                    La dimensión de prestación organiza la puerta de entrada del primer nivel de atención (I-1 a I-4) y la continuidad del cuidado en las Redes Integradas de Salud (RIS).
                  </p>
                </div>

                <div className="serums-appframe__cite">
                  <span className="serums-appframe__cite-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    Clave {previewQuestion.correctAnswer} verificada
                  </span>
                  <code>{previewQuestion.citation}</code>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PANTALLA 3: MOMENTO DEALT WORD-HIGHLIGHT + ÍNDICE NORMATIVO */}
        <section className="section" id="normas" data-moment="word-highlight" aria-labelledby="normas-h">
          <div className="wrap serums-statement-wrap">
            <div className="section-head serums-normas-head">
              <h2 id="normas-h">15 normas MINSA e INS</h2>
            </div>

            <p className="mo-wh__text serums-statement-text">
              Cada caso clínico consulta <strong>15 documentos oficiales del MINSA y del INS</strong>, recupera la <strong>página exacta del PDF</strong> y separa esquemas vigentes de normas derogadas.
            </p>

            <ul className="rows serums-norm-rows">
              <li>
                <span className="rows__name">
                  Hipertensión arterial en adultos
                  <small>Umbrales, metas y terapia combinada en primer nivel</small>
                </span>
                <span className="rows__value">GT 006-INS-2026 · HEARTS v1.1</span>
              </li>
              <li>
                <span className="rows__name">
                  Diabetes mellitus tipo 2
                  <small>Escalamiento con metformina, gliclazida, estatinas y referencia</small>
                </span>
                <span className="rows__value">HEARTS v1.2 · RM 719-2015</span>
              </li>
              <li>
                <span className="rows__name">
                  Inmunizaciones y cadena de frío
                  <small>Esquema nacional vigente, VRS en gestantes y rango +2 a +8 °C</small>
                </span>
                <span className="rows__value">NTS 246-2026 · NTS 242-2026</span>
              </li>
              <li>
                <span className="rows__name">
                  Tuberculosis, anemia, dengue y salud materna
                  <small>Esquema diario 2(HREZ)/4(HR), ajuste por altitud y Código Rojo</small>
                </span>
                <span className="rows__value">NTS 221 · 213 · 211 · 198 · 105</span>
              </li>
            </ul>
          </div>
        </section>

        {/* PANTALLA 4: ACCESO A CUENTA (GOOGLE OAUTH + CORREO SUPABASE) */}
        <section className="section ground-surface" id="acceso" aria-labelledby="acceso-h">
          <div className="wrap grid grid--top">
            <div className="span-5">
              <div className="section-head serums-access-head-block">
                <h2 id="acceso-h">Acceso al simulador SERUMS</h2>
                <p>
                  Guarda simulacros de 100 preguntas, banco de errores, flashcards y tu evolución por área del temario.
                </p>
              </div>
              <div className="serums-progress-visual" role="img" aria-label="Cobertura del banco oficial SERUMS: 500 preguntas de 2024-II a 2026-II y 15 documentos MINSA e INS">
                <div className="serums-progress-visual__top">
                  <span>Banco oficial · Medicina</span>
                  <strong>500 preg.</strong>
                </div>
                <ul className="serums-coverage-list">
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>SERUMS 2026-II y 2026-I</span>
                    <code>200 preg.</code>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>SERUMS 2025-II y 2025-I</span>
                    <code>200 preg.</code>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>SERUMS 2024-II</span>
                    <code>100 preg.</code>
                  </li>
                  <li>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>Índice MINSA e INS</span>
                    <code>15 PDFs</code>
                  </li>
                </ul>
                <div className="serums-progress-visual__foot">
                  <span>120 min · escala 0 a 20</span>
                  <span>Sincronizado en la nube</span>
                </div>
              </div>
            </div>

            <div className="span-6 start-7">
              <div className="serums-access-card">
                <div className="serums-access-head">
                  <h3>{authMode === 'login' ? 'Acceso a CODESOFT SERUMS' : 'Crear cuenta CODESOFT SERUMS'}</h3>
                </div>

                <button
                  id="btn-auth-gate-google"
                  type="button"
                  className="serums-google-btn"
                  onClick={handleGoogleAuth}
                  disabled={isSubmitting || loading}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#EA4335" d="M12 5c1.54 0 2.93.53 4.02 1.57l3.01-3.01C17.21 1.83 14.8 1 12 1 7.37 1 3.4 3.66 1.45 7.55l3.66 2.84C6.01 7.38 8.78 5 12 5z" />
                    <path fill="#4285F4" d="M23.49 12.28c0-.82-.07-1.6-.21-2.28H12v4.51h6.47c-.28 1.48-1.12 2.73-2.39 3.58l3.71 2.88c2.17-2 3.7-4.94 3.7-8.69z" />
                    <path fill="#FBBC05" d="M5.11 14.61c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.45 7.19C.53 9.03 0 11.11 0 13.32s.53 4.29 1.45 6.13l3.66-2.84z" />
                    <path fill="#34A853" d="M12 23.64c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.07.72-2.45 1.15-4.22 1.15-3.22 0-5.99-2.38-6.89-5.39L1.45 16.45C3.4 20.34 7.37 23.64 12 23.64z" />
                  </svg>
                  <span>Continuar con Google</span>
                </button>

                <div className="serums-divider">o con tu correo</div>

                <form
                  className="serums-auth-form"
                  action="mailto:dchumanlluen@gmail.com"
                  method="post"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  {authMode === 'register' && (
                    <div className="serums-auth-field">
                      <label htmlFor="auth-name">Nombre y apellido</label>
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        className="serums-auth-input"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        aria-invalid={fieldErrors.name ? 'true' : undefined}
                        aria-describedby={fieldErrors.name ? 'auth-name-err' : undefined}
                        required
                      />
                      {fieldErrors.name && <p id="auth-name-err" className="serums-auth-error">{fieldErrors.name}</p>}
                    </div>
                  )}

                  <div className="serums-auth-field">
                    <label htmlFor="auth-email">Correo electrónico</label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      className="serums-auth-input"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={fieldErrors.email ? 'true' : undefined}
                      aria-describedby={fieldErrors.email ? 'auth-email-err' : undefined}
                      required
                    />
                    {fieldErrors.email && <p id="auth-email-err" className="serums-auth-error">{fieldErrors.email}</p>}
                  </div>

                  <div className="serums-auth-field">
                    <label htmlFor="auth-password">Contraseña (mínimo 6 caracteres)</label>
                    <div className="serums-auth-input-wrap">
                      <input
                        id="auth-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        className="serums-auth-input has-eye"
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={fieldErrors.password ? 'true' : undefined}
                        aria-describedby={fieldErrors.password ? 'auth-password-err' : undefined}
                        required
                      />
                      <button
                        type="button"
                        className="serums-eye-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    </div>
                    {fieldErrors.password && <p id="auth-password-err" className="serums-auth-error">{fieldErrors.password}</p>}
                  </div>

                  <button
                    type="submit"
                    className="btn btn--primary"
                    style={{ width: '100%' }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? 'Procesando…'
                      : (authMode === 'login' ? 'Abrir simulador' : 'Crear cuenta')}
                    <ArrowIcon />
                  </button>

                  <p
                    className={`serums-auth-status ${statusKind === 'ok' ? 'is-ok' : (statusKind === 'error' || authError ? 'is-error' : '')} ${!(statusMessage || authError) ? 'is-empty' : ''}`}
                    role="status"
                    aria-live="polite"
                  >
                    {statusMessage || authError || ''}
                  </p>
                </form>

                <div className="serums-auth-switch">
                  <span>{authMode === 'login' ? '¿Aún no tienes cuenta?' : '¿Ya tienes cuenta?'}</span>
                  <button type="button" className="serums-switch-btn" onClick={toggleMode}>
                    {authMode === 'login' ? 'Crear cuenta gratis' : 'Iniciar sesión'}
                  </button>
                </div>

                <p className="serums-access-note">
                  Basado en normas del MINSA y del INS. Contrasta siempre dosis y criterios clínicos en el PDF oficial enlazado.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* PANTALLA 5: CIERRE WORDMARK + PIE OSCURO (close-word + footer-dark) */}
      <footer className="footer closing footer--dark ground-inverse" id="contacto" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--word">
            <div className="section-head--split">
              <div>
                <h2 id="close-h">Preparación SERUMS con 500 preguntas</h2>
                <p className="t-lead">Cinco cuadernillos oficiales y quince normas MINSA e INS listas para consultar.</p>
              </div>
              <a className="btn btn--primary" href="#acceso">
                Abrir simulador
                <ArrowIcon />
              </a>
            </div>
            <p className="close__word" aria-hidden="true">CODESOFT</p>
          </div>

          <div className="closing__links">
            <div className="grid">
              <div className="span-4 stack-4">
                <a className="nav__logo" href="#top">
                  <span className="mark" data-mark="dots" aria-hidden="true" />
                  CODESOFT
                </a>
                <p className="footer__lede">Plataforma independiente de preparación SERUMS para Medicina Humana, no afiliada al MINSA.</p>
              </div>

              <div className="span-2 start-7 footer__col">
                <h3>Plataforma</h3>
                <ul>
                  <li><a href="#simulador">Simulador</a></li>
                  <li><a href="#normas">Normas</a></li>
                  <li><a href="#acceso">Acceso</a></li>
                </ul>
              </div>

              <div className="span-2 footer__col">
                <h3>Normas</h3>
                <ul>
                  <li><a href="#normas">GT 006 y HEARTS</a></li>
                  <li><a href="#normas">NTS 246 y 242</a></li>
                  <li><a href="#normas">NTS 221 y 213</a></li>
                </ul>
              </div>

              <div className="span-2 footer__col">
                <h3>Contacto</h3>
                <ul>
                  <li><a href="mailto:dchumanlluen@gmail.com">dchumanlluen@gmail.com</a></li>
                  <li><a href="#simulador">SERUMS 2026-II</a></li>
                  <li><a href="#acceso">Cuenta gratuita</a></li>
                </ul>
              </div>
            </div>

            <div className="footer__legal">
              <span>© {new Date().getFullYear()} CODESOFT SERUMS · Elaborado por Dagner Aníbal Chumán Lluen</span>
              <span>Cuadernillos oficiales MINSA 2024-II a 2026-II</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default AuthPage;
