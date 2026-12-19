import { useEffect, useState } from 'react';
import type { Case } from '../types/case';
import type { Concept } from '../types/game';
import { usePageLocale } from '../i18n/useTranslation';

// Lightweight per-case metadata, generated at build/dev time by
// scripts/generate-case-index.mjs (see "predev"/"prebuild" npm scripts).
// Only the fields the Home page / Sidebar / CaseList need — the full case
// body (diagram, diagnosis, brief) is lazy-loaded per case via useCase().
import caseIndexEn from '../data/case-index.json';
import caseIndexPtBR from '../data/case-index.pt-BR.json';

// Concepts
import conceptsEn from '../data/concepts.json';
import conceptsPtBR from '../data/concepts-pt-BR.json';

export interface CaseIndexEntry {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  conceptId: string;
}

// Lazy loaders for full case bodies, keyed by locale. Vite code-splits each
// glob entry into its own chunk automatically — no vite.config.ts change needed.
const loaders: Record<string, Record<string, () => Promise<{ default: Case }>>> = {
  en: import.meta.glob<{ default: Case }>('../data/cases/case-*.json'),
  'pt-BR': import.meta.glob<{ default: Case }>('../data/cases/pt-BR/case-*.json'),
};

const caseIndexByLocale: Record<string, CaseIndexEntry[]> = {
  en: caseIndexEn,
  'pt-BR': caseIndexPtBR,
};

const conceptsByLocale: Record<string, Concept[]> = {
  en: conceptsEn as Concept[],
  'pt-BR': conceptsPtBR as Concept[],
};

function findLoader(locale: string, caseId: string) {
  const localeLoaders = loaders[locale] ?? loaders.en;
  const suffix = `${caseId}.json`;
  const key = Object.keys(localeLoaders).find((k) => k.endsWith(suffix));
  return key ? localeLoaders[key] : undefined;
}

export function useCase(caseId: string | undefined): { caseData: Case | null; loading: boolean } {
  const locale = usePageLocale();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!caseId) {
      setCaseData(null);
      setLoading(false);
      return;
    }

    const loader = findLoader(locale, caseId);
    if (!loader) {
      setCaseData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    loader()
      .then((mod) => {
        if (cancelled) return;
        setCaseData((mod.default as unknown as Case) ?? null);
      })
      .catch(() => {
        if (cancelled) return;
        setCaseData(null);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [caseId, locale]);

  // Keep the same case mounted while its translation loads so an active exercise keeps its answers.
  const currentCase = caseData?.id === caseId ? caseData : null;
  return { caseData: currentCase, loading: loading && !currentCase };
}

export function useAllCases(): CaseIndexEntry[] {
  const locale = usePageLocale();
  return caseIndexByLocale[locale] ?? caseIndexByLocale.en;
}

export function useConcepts(): Concept[] {
  const locale = usePageLocale();
  return conceptsByLocale[locale] ?? (conceptsEn as Concept[]);
}
