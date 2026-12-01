import React, { useEffect, useState } from 'react';
import { Stethoscope, Mail, Lock, User, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff, Clock, RotateCcw, Sparkles, ShieldCheck, TrendingUp } from 'lucide-react';
import { TREND_TOPIC_SUGGESTIONS } from '../../data/trendTopicSuggestions';
import { useAuth } from '../../hooks/useAuth';
import { sanitizeInput, isValidEmail } from '../../utils/securitySanitizer';
import { PulseRadarLoader } from '../Common/AnimatedIcons';

export function AuthGate() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, loading, error: authError } = useAuth();
  const [authMode, setAuthMode] = useState('login'); // 'login' o 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [previewQuestion, setPreviewQuestion] = useState(null);

  useEffect(() => {
    let isMounted = true;
    import('../../data/questionsData')
      .then(({ QUESTIONS_DATA }) => {
        const question = QUESTIONS_DATA.find((item) => item.id === '2026-II-M-2') || QUESTIONS_DATA[0];
        if (isMounted) setPreviewQuestion(question);
      })
      .catch((error) => console.warn('No se pudo cargar la pregunta de vista previa:', error));

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setRegisterSuccess(false);

    const cleanEmail = sanitizeInput(email).toLowerCase();
    const cleanName = sanitizeInput(fullName, { maxLength: 80 });

    if (!cleanEmail || !password) {
      setLocalError('Escribe tu correo y tu contraseña.');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setLocalError('Escribe un correo válido, con @ y dominio.');
      return;
    }

    if (password.length < 6) {
      setLocalError('La contraseña necesita al menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        const data = await registerWithEmail(cleanEmail, password, cleanName);
        if (data?.user && !data.session) {
          setRegisterSuccess(true);
        }
      } else {
        await loginWithEmail(cleanEmail, password);
      }
    } catch (err) {
      setLocalError(err.message || 'No pudimos iniciar sesión. Revisa tus datos e inténtalo otra vez.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLocalError('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalError(err.message || 'No pudimos conectar con Google. Inténtalo otra vez.');
      setIsSubmitting(false);
    }
  };

  // Temas con más peso en los exámenes recientes (los mismos que prioriza el generador)
  const trendTopics = TREND_TOPIC_SUGGESTIONS.slice(0, 3);

  return (
    <div className="auth-page">
      <main>
        <section className="auth-split" aria-labelledby="auth-title">
          <a className="skip-link" href="#auth-panel">Saltar al acceso</a>
          <img
            className="auth-split-img"
            src="/img/portada-ia.jpg"
            alt="Médica peruana en un puesto de salud andino revisando una pregunta en su tablet"
            width="1376"
            height="768"
            fetchPriority="high"
          />

          <div className="auth-visual">
            <div className="auth-visual-top">
              <div className="brand-section">
                <div className="brand-logo" aria-hidden="true">
                  <Stethoscope size={20} strokeWidth={2.25} />
                </div>
                <div className="brand-title-row">
                  <span className="brand-name">CODESOFT</span>
                  <span className="brand-badge">SERUMS</span>
                </div>
              </div>
              <span className="auth-visual-note hide-on-mobile">Medicina Humana · Perú</span>
            </div>

            <div className="auth-copy" data-enter>
              <span className="auth-kicker">
                <Sparkles size={15} />
                Preparación SERUMS · Medicina Humana
              </span>
              <h1 id="auth-title" className="auth-title">
                Practica el SERUMS con preguntas ilimitadas
              </h1>
              <p className="auth-lead">
                La IA las crea guiándose por exámenes oficiales y explica la clave y cada distractor.
              </p>

              <div className="auth-trend" aria-label="Temas en tendencia que prioriza la IA">
                <span className="auth-trend-label">
                  <TrendingUp size={15} />
                  En tendencia
                </span>
                {trendTopics.map((t) => (
                  <span key={t.label} className="auth-trend-chip">{t.label}</span>
                ))}
              </div>

              <dl className="auth-facts">
                <div className="auth-fact">
                  <dt className="visually-hidden">Generador</dt>
                  <dd><strong>IA</strong><span>casos inéditos por área o tema</span></dd>
                </div>
                <div className="auth-fact">
                  <dt className="visually-hidden">Preguntas oficiales</dt>
                  <dd><strong>500</strong><span>preguntas oficiales con clave</span></dd>
                </div>
                <div className="auth-fact">
                  <dt className="visually-hidden">Normas</dt>
                  <dd><strong>15</strong><span>documentos MINSA e INS indexados</span></dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="auth-panel">
          <div id="auth-panel" className="auth-card" data-enter-card>
            <h3 className="auth-card-title">{authMode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h3>
            <p className="auth-card-sub">
              {authMode === 'login'
                ? 'Tus respuestas, errores y simulacros se guardan en tu cuenta.'
                : 'Es gratis. Tu progreso queda guardado en cualquier dispositivo.'}
            </p>

            <button
              id="btn-auth-gate-google"
              type="button"
              className="google-btn"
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

            <div className="divider-label">o con tu correo</div>

            {(localError || authError) && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '1rem' }}>
                <AlertCircle size={16} />
                <span>{localError || authError}</span>
              </div>
            )}

            {registerSuccess && (
              <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>
                <CheckCircle2 size={16} />
                <span>Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {authMode === 'register' && (
                <div className="field">
                  <label className="field-label" htmlFor="auth-name">Nombre y apellido</label>
                  <div className="field-wrap">
                    <User size={17} className="field-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="field-input"
                      autoComplete="name"
                      placeholder="Tu nombre completo"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label className="field-label" htmlFor="auth-email">Correo electrónico</label>
                <div className="field-wrap">
                  <Mail size={17} className="field-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    className="field-input"
                    autoComplete="email"
                    inputMode="email"
                    required
                    placeholder="nombre@correo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="auth-password">Contraseña</label>
                <div className="field-wrap">
                  <Lock size={17} className="field-icon" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="field-input has-toggle"
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={6}
                    placeholder="Tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-describedby="auth-password-hint"
                  />
                  <button
                    type="button"
                    className="field-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <span id="auth-password-hint" style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  Mínimo 6 caracteres.
                </span>
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? (
                  <PulseRadarLoader size={18} color="currentColor" />
                ) : (
                  <>
                    <span>{authMode === 'login' ? 'Entrar al simulador' : 'Crear mi cuenta'}</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === 'login' ? '¿Aún no tienes cuenta? ' : '¿Ya tienes una cuenta? '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setLocalError('');
                }}
              >
                {authMode === 'login' ? 'Crea una gratis' : 'Inicia sesión'}
              </button>
            </p>

            <p className="auth-trust">
              <ShieldCheck size={15} />
              <span>Basado en las Normas Técnicas de Salud del MINSA. La IA puede equivocarse: cada caso cita su norma para que la contrastes.</span>
            </p>
          </div>
          </div>
        </section>

        <section className="auth-section" aria-labelledby="auth-preview-title">
          <div className="auth-section-copy">
            <h2 id="auth-preview-title" className="auth-section-title">
              La IA para practicar, el examen real para medirte.
            </h2>
            <p className="auth-lead" style={{ fontSize: '1.0625rem' }}>
              Genera casos nuevos del tema que te cueste y, cuando estés listo, resuelve los cuadernillos oficiales con su clave.
            </p>
            <ul className="feature-rows">
              <li>
                <Sparkles size={20} />
                <div>
                  <strong>Generador IA por norma y área</strong>
                  <span>Elige dengue, anemia, vacunas o cualquier tema y recibe un caso inédito con su justificación.</span>
                </div>
              </li>
              <li>
                <Clock size={20} />
                <div>
                  <strong>Simulacro con cronómetro</strong>
                  <span>Los 5 exámenes oficiales: 100 preguntas en 120 minutos y nota de 0 a 20.</span>
                </div>
              </li>
              <li>
                <RotateCcw size={20} />
                <div>
                  <strong>Banco de errores</strong>
                  <span>Cada fallo se guarda para repasarlo antes del examen.</span>
                </div>
              </li>
            </ul>
            <a href="#auth-panel" className="btn-primary auth-section-cta">
              <span>Entrar al simulador</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="preview-card" role="img" aria-busy={!previewQuestion} aria-label="Vista de una pregunta del examen SERUMS 2026-II respondida correctamente">
            {previewQuestion ? (
              <>
            <div className="preview-top">
              <span className="question-number-tag">
                Pregunta 2 de 100
                <span className="question-source">SERUMS 2026-II · pág. {previewQuestion.page}</span>
              </span>
              <span
                className="category-tag"
                style={{ color: 'var(--cat-gestion)', backgroundColor: 'color-mix(in oklab, var(--cat-gestion) 10%, transparent)', border: '1px solid color-mix(in oklab, var(--cat-gestion) 32%, transparent)' }}
              >
                Gestión y APS
              </span>
            </div>
            <p className="preview-stem">{previewQuestion.question}</p>
            <div className="preview-options">
              {Object.entries(previewQuestion.options).map(([letter, text]) => {
                const isKey = letter === previewQuestion.correctAnswer;
                return (
                  <div key={letter} className={`option-item ${isKey ? 'correct' : 'dimmed'}`}>
                    <span className="option-letter">{letter}</span>
                    <span className="option-text">{text}</span>
                    {isKey && (
                      <span className="option-status">
                        <CheckCircle2 size={17} />
                        <span>Clave</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="preview-footer">
              <span>Respondidas 2 de 100</span>
              <span className="preview-timer">01:58:12</span>
            </div>
              </>
            ) : (
              <div className="preview-loading">
                <span>Banco oficial · SERUMS 2026-II</span>
                <strong>Preparando la vista de pregunta</strong>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="auth-footer">
        <span>CODESOFT SERUMS · plataforma independiente, no afiliada al MINSA.</span>
        <span>Cuadernillos oficiales de Medicina Humana, procesos 2024-II a 2026-II.</span>
        <span className="auth-footer-credit">
          © {new Date().getFullYear()} · Elaborado por <strong>Dagner Aníbal Chumán Lluen</strong>, Ingeniero de Sistemas Full Stack.
        </span>
      </footer>
    </div>
  );
}
