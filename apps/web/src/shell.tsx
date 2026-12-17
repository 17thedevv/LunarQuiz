import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { art } from './art';
import { usePreferences } from './preferences';
import type { Message } from './messages';

const links: [string, Message][] = [
  ['/', 'home'], ['/play', 'play'], ['/host', 'host'], ['/create', 'create'],
  ['/discover', 'discover'], ['/profile', 'profile'], ['/settings', 'settings'],
];

export function Shell() {
  const { theme, t } = usePreferences();
  const location = useLocation();
  const [offline, setOffline] = useState(!navigator.onLine);
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setMenu(false);
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return <>
    <a className="skip" href="#main">{t('skip')}</a>
    <header className="site-header container-width" onKeyDown={event => {
      if (event.key === 'Escape' && menu) {
        setMenu(false);
        menuButton.current?.focus();
      }
    }}>
      <NavLink className="wordmark" to="/" aria-label={'LunarQuiz · ' + t('home')}>
        <img src={theme === 'light' ? art.lightLogo : art.darkLogo} alt="" width="460" height="108" />
      </NavLink>
      <button ref={menuButton} className="button nav-toggle" aria-expanded={menu} aria-controls="main-nav"
        onClick={() => setMenu(!menu)}>{menu ? t('close') : t('menu')}</button>
      <nav id="main-nav" className={menu ? 'site-nav expanded' : 'site-nav'} aria-label={t('navigation')}>
        {links.map(([path, label]) => <NavLink key={path} to={path} end>{t(label)}</NavLink>)}
      </nav>
    </header>
    {offline && <p className="offline container-width" role="status">{t('offline')}</p>}
    <main className="container-width main" id="main" tabIndex={-1} ref={main}><Outlet /></main>
    <footer className="container-width footer"><strong>LunarQuiz</strong><span>{t('footer')}</span></footer>
  </>;
}
