import { createContext, useCallback, useContext } from 'react';
import { useGameState } from '../hooks/useGameState';
import type { Locale } from './index';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

const messages: Record<string, Record<string, string>> = {
  en,
  'pt-BR': ptBR,
};

export const PageLocale = createContext<Locale | null>(null);
export const NavigateToLocale = createContext<((href: string) => void) | null>(null);

export function usePageLocale(): Locale {
  const requested = useContext(PageLocale);
  const stored = useGameState((s) => s.locale);
  return requested ?? stored;
}

export function useTranslation() {
  const locale = usePageLocale();

  const t = useCallback(
    (key: string): string => {
      return messages[locale]?.[key] ?? messages.en[key] ?? key;
    },
    [locale],
  );

  return { t, locale };
}
