import React, { useState } from 'react';
import { Stethoscope, Mail, Lock, User, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff, Clock, BookOpen, RotateCcw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { sanitizeInput, isValidEmail } from '../../utils/securitySanitizer';
import { PulseRadarLoader } from '../Common/AnimatedIcons';
import { QUESTIONS_DATA } from '../../data/questionsData';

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

  const previewQuestion = QUESTIONS_DATA.find((q) => q.id === '2026-II-M-2') || QUESTIONS_DATA[0];

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <div className="brand-section">
          <div className="brand-logo" aria-hidden="true">
            <Stethoscope size={20} strokeWidth={2.25} />
          </div>
          <div className="brand-title-row">
            <span className="brand-name">CODESOFT</span>
            <span className="brand-badge">SERUMS</span>
          </div>
        </div>
        <span className="auth-topbar-note hide-on-mobile">Medicina Humana · Perú</span>
      </header>

      <main>
        <section className="auth-hero" aria-labelledby="auth-title">
          <div className="auth-copy" data-enter>
            <span className="auth-kicker">Incluye el examen 2026-II</span>
            <h1 id="auth-title" className="auth-title">
              Simulador del examen SERUMS de Medicina
            </h1>
            <p className="auth-lead">
              Practica con los cuadernillos oficiales del MINSA: cada pregunta con su clave, cronómetro de 120 minutos y nota de 0 a 20 al terminar.
            </p>
            <dl className="auth-facts">
              <div className="auth-fact">
                <dt className="visually-hidden">Preguntas</dt>
                <dd><strong>500</strong><span>preguntas oficiales con clave</span></dd>
              </div>
              <div className="auth-fact">
                <dt className="visually-hidden">Procesos</dt>
                <dd><strong>5</strong><span>exámenes, del 2024-II al 2026-II</span></dd>
              </div>
              <div className="auth-fact">
                <dt className="visually-hidden">Tiempo</dt>
                <dd><strong>120</strong><span>minutos, como el examen real</span></dd>
              </div>
            </dl>
          </div>

          <div className="auth-card" data-enter-card>
            <h2>{authMode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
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
          </div>
        </section>

        <section className="auth-section" aria-labelledby="auth-preview-title">
          <div className="auth-section-copy">
            <h2 id="auth-preview-title" className="auth-section-title">
              Las preguntas del examen real, con su clave.
            </h2>
            <p className="auth-lead" style={{ fontSize: '1.0625rem' }}>
              Cada pregunta muestra su área del temario y la página del cuadernillo. Al responder ves la clave oficial al instante.
            </p>
            <ul className="feature-rows">
              <li>
                <Clock size={20} />
                <div>
                  <strong>Simulacro con cronómetro</strong>
                  <span>Las 100 preguntas en 120 minutos, con nota de 0 a 20.</span>
                </div>
              </li>
              <li>
                <BookOpen size={20} />
                <div>
                  <strong>Modo tutor por áreas</strong>
                  <span>Filtra por salud pública, pediatría, gestión y más.</span>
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
          </div>

          <div className="preview-card" role="img" aria-label="Vista de una pregunta del examen SERUMS 2026-II respondida correctamente">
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
          </div>
        </section>
      </main>

      <footer className="auth-footer">
        <span>CODESOFT SERUMS · plataforma independiente, no afiliada al MINSA.</span>
        <span>Cuadernillos oficiales de Medicina Humana, procesos 2024-II a 2026-II.</span>
      </footer>
    </div>
  );
}
