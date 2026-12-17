import { Link } from 'react-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePreferences } from './preferences';

export function Action({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) {
  return <Link className={primary ? 'button primary' : 'button'} to={to}>{children}</Link>;
}

export function Panel({ children }: { children: ReactNode }) {
  return <section className="panel">{children}</section>;
}

export function Loading() {
  const { t } = usePreferences();
  return <p className="panel loading" role="status">{t('loading')}</p>;
}

export function RouteError() {
  const { t } = usePreferences();
  return <Panel><h1>{t('error')}</h1><p>{t('errorCopy')}</p><div className="actions">
    <button className="button primary" onClick={() => location.reload()}>{t('retry')}</button>
    <Action to="/">{t('goHome')}</Action>
  </div></Panel>;
}

export function Confirm({ title, confirm, onConfirm, onClose }: {
  title: string; confirm: string; onConfirm: () => void; onClose: () => void;
}) {
  const { t } = usePreferences();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    return () => {
      element?.close();
      trigger?.focus();
    };
  }, []);
  return <dialog ref={dialog} onCancel={onClose} aria-labelledby="confirm-title">
    <h2 id="confirm-title">{title}</h2>
    <div className="actions">
      <button className="button" autoFocus onClick={onClose}>{t('cancel')}</button>
      <button className="button primary" onClick={onConfirm}>{confirm}</button>
    </div>
  </dialog>;
}
