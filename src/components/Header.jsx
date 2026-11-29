import React from 'react';
import { Stethoscope, Moon, Sun, Printer, Menu, X, BookOpen } from 'lucide-react';
import { AuthButton } from './Auth/AuthButton';

export function Header({
  theme,
  onToggleTheme,
  onOpenExport,
  onOpenDocs,
  isDocsActive = false,
  onOpenAuthModal,
  isMobileMenuOpen,
  onToggleMobileMenu,
  career,
  canExport = true,
  onGoHome = () => {}
}) {
  return (
    <header className="main-header" id="serums-main-header">
      <div className="header-inner">
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <button
          type="button"
          className="brand-section brand-home-btn"
          onClick={onGoHome}
          aria-label="CODESOFT SERUMS: ir al inicio"
          title="Ir al inicio"
        >
          <div className="brand-logo" aria-hidden="true">
            <Stethoscope size={20} strokeWidth={2.25} />
          </div>
          <div className="brand-info">
            <div className="brand-title-row">
              <span className="brand-name">CODESOFT</span>
              <span className="brand-badge">SERUMS</span>
            </div>
            <p className="brand-subtitle">Medicina Humana · banco oficial e IA</p>
          </div>
        </button>

        <div className="header-controls">
          <div className="desktop-controls-group">
            <button
              id="btn-open-docs"
              type="button"
              className={`header-btn ${isDocsActive ? 'is-active' : ''}`}
              onClick={onOpenDocs}
              aria-pressed={isDocsActive}
              title={isDocsActive ? 'Cerrar la guía y volver' : 'Guía de uso y normas técnicas'}
            >
              <BookOpen size={16} />
              <span>{isDocsActive ? 'Cerrar guía' : 'Guía'}</span>
            </button>

            {canExport && (
              <button
                id="btn-open-export"
                type="button"
                className="icon-circle-btn"
                onClick={onOpenExport}
                title="Imprimir o exportar un examen"
                aria-label="Imprimir o exportar un examen"
              >
                <Printer size={17} />
              </button>
            )}
          </div>

          <button
            id="btn-theme-toggle"
            type="button"
            className="theme-toggle-circle-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}
            aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="desktop-controls-group">
            <AuthButton onOpenAuthModal={onOpenAuthModal} career={career} />
          </div>

          <button
            id="btn-mobile-menu"
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
