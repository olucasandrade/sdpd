import { useContext } from 'react';
import { NavigateToLocale } from '../../i18n/useTranslation';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '../../i18n';
import { localizedPath } from '../../publicRoutes';

export function LanguageLink({ className }: { className: string }) {
  const { pathname, search, hash } = useLocation();
  const { locale, t } = useTranslation();
  const navigateToLocale = useContext(NavigateToLocale);
  const next = locale === 'en' ? 'pt-BR' : 'en';
  const href = localizedPath(pathname, next) + search + hash;
  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        if (!navigateToLocale || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        navigateToLocale(href);
      }}
      hrefLang={next}
      aria-label={t(locale === 'en' ? 'header.localeToggle.toPt' : 'header.localeToggle.toEn')}
    >
      {next === 'pt-BR' ? 'PT' : 'EN'}
    </a>
  );
}
