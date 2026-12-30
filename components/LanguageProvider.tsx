'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type SiteLang = 'en' | 'hi';

type LanguageContextValue = {
  lang: SiteLang;
  isHindi: boolean;
  setLang: (next: SiteLang) => void;
  t: <TVal>(en: TVal, hi: TVal) => TVal;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isHindi: false,
  setLang: () => {},
  t: (en) => en,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>('en');

  useEffect(() => {
    const applySaved = (raw: string | null) => {
      const next: SiteLang = raw === 'hi' ? 'hi' : 'en';
      setLangState(next);
      document.documentElement.dataset.lang = next;
      if (next === 'hi') {
        document.documentElement.lang = 'hi';
      } else if (!raw || raw === 'en') {
        document.documentElement.lang = 'en';
      }
    };

    applySaved(window.localStorage.getItem('user-language'));

    const onCustomChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      applySaved(detail ?? window.localStorage.getItem('user-language'));
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === 'user-language') {
        applySaved(event.newValue);
      }
    };

    window.addEventListener('site-language-change', onCustomChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('site-language-change', onCustomChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setLang = useCallback((next: SiteLang) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('user-language', next);
      document.documentElement.dataset.lang = next;
      document.documentElement.lang = next;
      window.dispatchEvent(new CustomEvent('site-language-change', { detail: next }));
    }
  }, []);

  const t = useCallback(
    <TVal,>(en: TVal, hi: TVal): TVal => (lang === 'hi' ? hi : en),
    [lang],
  );

  const value = useMemo(
    () => ({ lang, isHindi: lang === 'hi', setLang, t }),
    [lang, setLang, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function T({
  en,
  hi,
}: {
  en: ReactNode;
  hi: ReactNode;
}) {
  const { isHindi } = useLanguage();
  return <>{isHindi ? hi : en}</>;
}
