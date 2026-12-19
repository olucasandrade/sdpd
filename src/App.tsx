import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from './i18n';
import { origin, locales, localizedPath, routesFor } from './publicRoutes';
import { MotionConfig } from 'framer-motion';
import { GameLayout } from './components/layout/GameLayout';
import { HomePage } from './pages/HomePage';
import { CasePage } from './pages/CasePage';
import { ChaosPage } from './pages/ChaosPage';
import { DailyDrillPage } from './pages/DailyDrillPage';
import { NotebookPage } from './pages/NotebookPage';
import { CheatsheetPage } from './pages/CheatsheetPage';

function PageMetadata() {
  const { pathname } = useLocation();
  const { locale } = useTranslation();

  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const page = routesFor(locale).find((route) => route.path === path);
    document.title = page?.title ?? 'SDPD';
    const url = origin + localizedPath(path, locale);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[name="description"]')?.setAttribute('content', page?.description ?? '');
    document.querySelector('meta[name="robots"]')?.setAttribute('content', page?.indexable ? 'index,follow' : 'noindex,follow');
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    if (page?.indexable) {
      for (const language of locales) {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = language;
        link.href = origin + localizedPath(path, language);
        document.head.append(link);
      }
    }
  }, [pathname, locale]);

  return null;
}

export function GameRoutes({ casePreview }: { casePreview?: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <PageMetadata />
      <Routes>
        <Route element={<GameLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/case/:caseId" element={casePreview ?? <CasePage />} />
          <Route path="/chaos" element={<ChaosPage />} />
          <Route path="/daily" element={<DailyDrillPage />} />
          <Route path="/notebook" element={<NotebookPage />} />
          <Route path="/cheatsheet" element={<CheatsheetPage />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}

export default function App({ basename }: { basename?: string }) {
  return <BrowserRouter basename={basename}><GameRoutes /></BrowserRouter>;
}
