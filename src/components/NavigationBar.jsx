import React from 'react';
import { LayoutDashboard, Timer, BookOpen, Layers, AlertTriangle, BarChart3, Search, Sparkles, X, ChevronRight, Award, LogOut, LifeBuoy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function NavigationBar({
  activeTab,
  onSelectTab,
  mistakesCount = 0,
  savedCount = 0,
  isMobileMenuOpen = false,
  onCloseMobileMenu = () => {},
  bankCount = 0,
  career = null,
  onOpenDocs = null
}) {
  const { isAuthenticated, logout } = useAuth();
  const mainTabs = [
    { id: 'home', label: 'Inicio', icon: LayoutDashboard, count: null },
    { id: 'exam', label: 'Simulacro', icon: Timer, count: null },
    { id: 'tutor', label: 'Modo tutor', icon: BookOpen, count: null },
    { id: 'ai', label: 'Generador IA', icon: Sparkles, count: null },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, count: null },
    { id: 'mistakes', label: 'Errores', icon: AlertTriangle, count: mistakesCount > 0 ? mistakesCount : null, isDanger: mistakesCount > 0 },
    { id: 'analytics', label: 'Progreso', icon: BarChart3, count: null },
    { id: 'search', label: 'Buscador', icon: Search, count: bankCount > 0 ? bankCount : null },
    { id: 'academies', label: 'Academias', icon: Award, count: null }
  ];

  return (
    <>
      <nav className="main-nav-bar" id="serums-main-nav-bar" aria-label="Módulos">
        <div className="main-nav-inner">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                type="button"
                className={`nav-pill-btn ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(tab.id);
                  onCloseMobileMenu();
                }}
              >
                <Icon size={17} className="pill-icon" />
                <span className="pill-label-desktop">{tab.label}</span>
                {tab.count !== null && (
                  <span className={`pill-badge ${tab.isDanger ? 'danger' : ''}`}>{tab.count}</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={onCloseMobileMenu}>
          <div
            className="mobile-drawer-content"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de módulos"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div className="drawer-title-group">
                <h3>Módulos</h3>
                <p>{career ? `${career.name} · SERUMS` : 'SERUMS'}</p>
              </div>
              <button type="button" className="drawer-close-btn" onClick={onCloseMobileMenu} aria-label="Cerrar menú">
                <X size={20} />
              </button>
            </div>

            <div className="drawer-items-list">
              {mainTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`drawer-menu-item ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      onSelectTab(tab.id);
                      onCloseMobileMenu();
                    }}
                  >
                    <span className="item-icon-box">
                      <Icon size={18} />
                    </span>
                    <span className="item-text-box">
                      <span className="item-title">{tab.label}</span>
                    </span>
                    {tab.count !== null && (
                      <span className={`drawer-badge ${tab.isDanger ? 'danger' : ''}`}>{tab.count}</span>
                    )}
                    <ChevronRight size={16} className="item-arrow" />
                  </button>
                );
              })}

              {onOpenDocs && (
                <button
                  type="button"
                  className="drawer-menu-item"
                  onClick={() => {
                    onCloseMobileMenu();
                    onOpenDocs();
                  }}
                >
                  <span className="item-icon-box">
                    <LifeBuoy size={18} />
                  </span>
                  <span className="item-text-box">
                    <span className="item-title">Guía de uso</span>
                  </span>
                  <ChevronRight size={16} className="item-arrow" />
                </button>
              )}

              {isAuthenticated && (
                <button
                  type="button"
                  className="drawer-menu-item"
                  onClick={() => {
                    onCloseMobileMenu();
                    logout();
                  }}
                >
                  <span className="item-icon-box" style={{ color: 'var(--danger)' }}>
                    <LogOut size={18} />
                  </span>
                  <span className="item-text-box">
                    <span className="item-title" style={{ color: 'var(--danger)' }}>Cerrar sesión</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
