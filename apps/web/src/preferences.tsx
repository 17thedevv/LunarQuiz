import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { messages, type Locale, type Message } from './messages';

type Theme = 'dark' | 'light';
interface Preferences {
  locale: Locale;
  theme: Theme;
  setLocale: (value: Locale) => void;
  setTheme: (value: Theme) => void;
  t: (key: Message) => string;
}
const preferences = createContext<Preferences | null>(null);

function stored(key: string) {
  try { return localStorage.getItem('lq.' + key); } catch { return null; }
}

function store(key: string, value: string) {
  try { localStorage.setItem('lq.' + key, value); } catch { /* Session-only preference. */ }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => stored('locale') === 'en' ? 'en' : 'vi');
  const [theme, setTheme] = useState<Theme>(() => stored('theme') === 'light' ? 'light' : 'dark');
  useEffect(() => {
    document.documentElement.lang = locale;
    store('locale', locale);
  }, [locale]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#17162b' : '#fff9ef');
    store('theme', theme);
  }, [theme]);
  return <preferences.Provider value={{ locale, theme, setLocale, setTheme, t: key => messages[locale][key] }}>
    {children}
  </preferences.Provider>;
}

export function usePreferences() {
  const value = useContext(preferences);
  if (!value) throw new Error('Missing preference provider');
  return value;
}
