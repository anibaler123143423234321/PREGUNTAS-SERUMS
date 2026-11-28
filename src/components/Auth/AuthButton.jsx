import React, { useState, useRef, useEffect } from 'react';
import { LogOut, ChevronDown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill="#EA4335" d="M12 5c1.54 0 2.93.53 4.02 1.57l3.01-3.01C17.21 1.83 14.8 1 12 1 7.37 1 3.4 3.66 1.45 7.55l3.66 2.84C6.01 7.38 8.78 5 12 5z" />
      <path fill="#4285F4" d="M23.49 12.28c0-.82-.07-1.6-.21-2.28H12v4.51h6.47c-.28 1.48-1.12 2.73-2.39 3.58l3.71 2.88c2.17-2 3.7-4.94 3.7-8.69z" />
      <path fill="#FBBC05" d="M5.11 14.61c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.45 7.19C.53 9.03 0 11.11 0 13.32s.53 4.29 1.45 6.13l3.66-2.84z" />
      <path fill="#34A853" d="M12 23.64c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.07.72-2.45 1.15-4.22 1.15-3.22 0-5.99-2.38-6.89-5.39L1.45 16.45C3.4 20.34 7.37 23.64 12 23.64z" />
    </svg>
  );
}

export function AuthButton({ onOpenAuthModal, career }) {
  const { user, isAuthenticated, isAdmin, logout, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (loading) {
    return <div className="account-skeleton" aria-hidden="true" />;
  }

  if (!isAuthenticated) {
    return (
      <button
        id="btn-google-login-header"
        type="button"
        className="header-btn"
        onClick={onOpenAuthModal}
        title="Inicia sesión para guardar tu progreso"
      >
        <GoogleIcon />
        <span>Iniciar sesión</span>
      </button>
    );
  }

  const userMetadata = user.user_metadata || {};
  const avatarUrl = userMetadata.avatar_url || userMetadata.picture;
  const fullName = userMetadata.full_name || userMetadata.name || user.email?.split('@')[0] || 'Postulante SERUMS';
  const email = user.email || '';
  const firstName = fullName.split(' ')[0];

  return (
    <div className="account" ref={menuRef}>
      <button
        type="button"
        className="account-btn"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-haspopup="menu"
        aria-expanded={dropdownOpen}
        aria-label={`Cuenta de ${fullName}`}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="account-avatar" referrerPolicy="no-referrer" />
        ) : (
          <span className="account-avatar account-avatar--initial" aria-hidden="true">
            {fullName.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="account-name">{isAdmin ? 'Admin' : firstName}</span>
        <ChevronDown size={15} className={`account-chevron ${dropdownOpen ? 'is-open' : ''}`} />
      </button>

      {dropdownOpen && (
        <div className="account-menu" role="menu">
          <div className="account-menu-head">
            <strong>{fullName}</strong>
            <span>{email}</span>
            <span className="account-role">
              {isAdmin && <ShieldCheck size={14} />}
              {isAdmin ? 'Administrador' : `${career?.title || 'Profesional'} · postulante SERUMS`}
            </span>
          </div>
          <button
            type="button"
            role="menuitem"
            className="account-menu-item is-danger"
            onClick={() => {
              setDropdownOpen(false);
              logout();
            }}
          >
            <LogOut size={16} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      )}
    </div>
  );
}
