import { useEffect } from 'react';

export function useKeyboardShortcuts({
  onSelectOption,
  onNext,
  onPrev,
  onFlag,
  isEnabled = true
}) {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (e) => {
      // No activar si el usuario esta escribiendo en un input o textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) return;
      // Respetar los atajos del sistema (Cmd/Ctrl+C, Cmd+F, etc.)
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Con un modal abierto (guía, resultados, ficha) el teclado es del modal
      if (document.querySelector('.modal-backdrop, .modal-overlay')) return;

      const key = e.key.toUpperCase();

      // Alternativas 1-4 o A-D
      if (['1', 'A'].includes(key) && onSelectOption) {
        e.preventDefault();
        onSelectOption('A');
      } else if (['2', 'B'].includes(key) && onSelectOption) {
        e.preventDefault();
        onSelectOption('B');
      } else if (['3', 'C'].includes(key) && onSelectOption) {
        e.preventDefault();
        onSelectOption('C');
      } else if (['4', 'D'].includes(key) && onSelectOption) {
        e.preventDefault();
        onSelectOption('D');
      } else if (['5', 'E'].includes(key) && onSelectOption) {
        e.preventDefault();
        onSelectOption('E');
      } else if (key === 'F' && onFlag) {
        e.preventDefault();
        onFlag();
      } else if ((key === 'ARROWRIGHT' || key === 'N') && onNext) {
        e.preventDefault();
        onNext();
      } else if ((key === 'ARROWLEFT' || key === 'P') && onPrev) {
        e.preventDefault();
        onPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectOption, onNext, onPrev, onFlag, isEnabled]);
}
