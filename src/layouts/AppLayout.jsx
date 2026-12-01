import React, { Suspense, useEffect } from 'react';
import { Header } from '../components/Header';
import { NavigationBar } from '../components/NavigationBar';

const LOCKED_FIT_TABS = new Set(['exam', 'tutor', 'ai', 'flashcards', 'search']);
const FIT_TABS = new Set(['home', ...LOCKED_FIT_TABS]);

export function AppLayout({
  theme,
  onToggleTheme,
  onOpenExport,
  onOpenDocs,
  isDocsOpen,
  onOpenAuthModal,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  career,
  activeTab,
  onSelectTab,
  onGoHome,
  mistakesCount,
  bankCount,
  children,
  modals
}) {
  useEffect(() => {
    document.body.classList.add('is-app-shell');
    return () => {
      document.body.classList.remove('is-app-shell');
    };
  }, []);

  const isFitTab = FIT_TABS.has(activeTab);
  const isLockedFit = LOCKED_FIT_TABS.has(activeTab);

  return (
    <div className={`app-container ${isLockedFit ? 'is-fit-shell' : ''}`}>
      <Header
        theme={theme}
        onToggleTheme={onToggleTheme}
        onOpenExport={onOpenExport}
        onOpenDocs={onOpenDocs}
        isDocsActive={isDocsOpen}
        onOpenAuthModal={onOpenAuthModal}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={onToggleMobileMenu}
        onCloseMobileMenu={onCloseMobileMenu}
        career={career}
        onGoHome={onGoHome}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        mistakesCount={mistakesCount}
        bankCount={bankCount}
      />

      <NavigationBar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        mistakesCount={mistakesCount}
        isMobileMenuOpen={isMobileMenuOpen}
        onCloseMobileMenu={onCloseMobileMenu}
        bankCount={bankCount}
        career={career}
        onOpenDocs={onOpenDocs}
        variant="drawer"
      />

      <main id="contenido" className={`content-wrapper ${isFitTab ? 'is-fit' : ''} ${isLockedFit ? 'is-locked-fit' : ''}`}>
        {children}
      </main>

      <footer className="app-footer">
        <span>© {new Date().getFullYear()} CODESOFT SERUMS</span>
        <span>Elaborado por <strong>Dagner Aníbal Chumán Lluen</strong></span>
        <a href="mailto:dchumanlluen@gmail.com">dchumanlluen@gmail.com</a>
      </footer>

      <Suspense fallback={null}>
        {modals}
      </Suspense>
    </div>
  );
}

export default AppLayout;
