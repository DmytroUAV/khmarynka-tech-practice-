import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Lang, getStrings } from '../utils/i18n';

const LANG_KEY = 'app_lang';

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => Promise<void>;
  t: (key: keyof ReturnType<typeof getStrings>) => string;
}

const LanguageContext = createContext<LangCtx>({
  lang: 'uk',
  setLang: async () => {},
  t: (k) => String(k),
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('uk');

  useEffect(() => {
    SecureStore.getItemAsync(LANG_KEY).then(v => {
      if (v === 'en' || v === 'uk') setLangState(v);
    });
  }, []);

  async function setLang(l: Lang) {
    setLangState(l);
    await SecureStore.setItemAsync(LANG_KEY, l);
  }

  const strings = getStrings(lang);
  const t = (key: keyof typeof strings): string => strings[key] ?? String(key);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
