import React from 'react';
import { Moon, Sun, Printer, Menu, X, BookOpen } from 'lucide-react';
import { AuthButton } from './Auth/AuthButton';
import { NavigationBar } from './NavigationBar';

export function Header({
  theme,
  onToggleTheme,
  onOpenExport,
  onOpenDocs,
  isDocsActive = false,
  onOpenAuthModal,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  career,
  canExport = true,
  onGoHome = () => {},
  activeTab,
  onSelectTab,
  mistakesCount = 0,
  bankCount = 0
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
          <span className="mark brand-mark" data-mark="dots" aria-hidden="true" />
          <span className="brand-title-row">
            <span className="brand-name">CODESOFT</span>
            <span className="brand-badge">SERUMS</span>
          </span>
        </button>

        <NavigationBar
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          mistakesCount={mistakesCount}
          bankCount={bankCount}
          onCloseMobileMenu={onCloseMobileMenu}
          variant="inline"
        />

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
              <BookOpen size={15} />
              <span>{isDocsActive ? 'Cerrar' : 'Guía'}</span>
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
                <Printer size={15} />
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
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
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
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
