import { useLocation } from 'react-router-dom';
import { useTranslation } from '../../i18n';
import { localizedPath } from '../../publicRoutes';

export function LanguageLink({ className }: { className: string }) {
  const { pathname, search, hash } = useLocation();
  const { locale, t } = useTranslation();
  const next = locale === 'en' ? 'pt-BR' : 'en';
  return (
    <a
      className={className}
      href={localizedPath(pathname, next) + search + hash}
      hrefLang={next}
      aria-label={t(locale === 'en' ? 'header.localeToggle.toPt' : 'header.localeToggle.toEn')}
    >
      {next === 'pt-BR' ? 'PT' : 'EN'}
    </a>
  );
}
