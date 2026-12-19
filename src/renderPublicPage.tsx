import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { GameRoutes } from './App';
import { PageLocale } from './i18n/useTranslation';
import { locales, localizedPath, origin, routesFor } from './publicRoutes';
import type { Locale } from './i18n';

export { locales, localizedPath, origin, routesFor };

interface CasePreview {
  title: string;
  brief: { narrative: string; objective: string };
}

export function renderPublicPage(path: string, locale: Locale, incident?: CasePreview) {
  return renderToString(
    <PageLocale.Provider value={locale}>
      <MemoryRouter initialEntries={[localizedPath(path, locale)]} basename={locale === 'pt-BR' ? '/pt-br' : undefined}>
      <GameRoutes casePreview={incident && (
        <article className="mx-auto max-w-3xl p-6">
          <h1 className="font-display text-4xl text-white">{incident.title}</h1>
          <p className="mt-4 text-white/80">{incident.brief.narrative}</p>
          <p className="mt-4 text-amber-300">{incident.brief.objective}</p>
        </article>
      )} />
      </MemoryRouter>
    </PageLocale.Provider>,
  );
}
