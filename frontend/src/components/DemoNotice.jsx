import { useEffect, useState, useCallback } from 'react';

// Глобальное модальное окно «Демоверсия» для ещё не реализованного функционала.
// Показывается через showDemo().
const EVENT = 'dsh:demo-notice';

export function showDemo() {
  window.dispatchEvent(new Event(EVENT));
}

export default function DemoNotice() {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onShow = () => setOpen(true);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener(EVENT, onShow);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(EVENT, onShow);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!open) return null;

  return (
    <div className="demo-overlay" onClick={close}>
      <div className="demo-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="demo-text">Демоверсия</div>
        <button type="button" className="demo-ok" onClick={close} autoFocus>OK</button>
      </div>
    </div>
  );
}
