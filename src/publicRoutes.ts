import type { Locale } from './i18n';
import { CATEGORIES } from './data/categories';
import enCases from './data/case-index.json';
import ptCases from './data/case-index.pt-BR.json';

export const origin = 'https://sdpd.live';
export const locales = ['en', 'pt-BR'] as const;

const pageCopy = {
  en: {
    homeTitle: 'System Design Game · Solve 33 Outages with SDPD',
    homeDescription: 'Investigate distributed system failures in 33 detective cases. Practice replication, caching and more in a free system design game.',
    cheatTitle: 'System Design Interview Cheat Sheet · SDPD',
    cheatDescription: 'Use a 45-minute interview plan and worked capacity estimates to practice system design trade-offs.',
    chaosTitle: 'Distributed Systems Chaos Simulator · SDPD',
    chaosDescription: 'Inject replica lag, cache failures and more into a simulated distributed system, then test how to restore it.',
    dailyTitle: 'Daily Drill · SDPD',
    notebookTitle: 'Detective’s Notebook · SDPD',
  },
  'pt-BR': {
    homeTitle: 'Jogo de design de sistemas · Resolva 33 casos no SDPD',
    homeDescription: 'Investigue falhas em sistemas distribuídos em 33 casos. Pratique replicação, cache e outros temas em um jogo gratuito.',
    cheatTitle: 'Guia rápido para entrevistas de design de sistemas · SDPD',
    cheatDescription: 'Pratique decisões de arquitetura com um roteiro de entrevista de 45 minutos e exemplos de estimativa de capacidade.',
    chaosTitle: 'Simulador de caos para sistemas distribuídos · SDPD',
    chaosDescription: 'Simule falhas de cache e atrasos de replicação em um sistema distribuído e teste como recuperá-lo.',
    dailyTitle: 'Desafio diário · SDPD',
    notebookTitle: 'Caderno do detetive · SDPD',
  },
};

export function localeFromPath(path: string): Locale {
  return /^\/pt-br(?:\/|$)/.test(path) ? 'pt-BR' : 'en';
}

export function localizedPath(path: string, locale: Locale): string {
  return locale === 'pt-BR' ? '/pt-br' + (path === '/' ? '' : path) : path;
}

export function routesFor(locale: Locale) {
  const copy = pageCopy[locale];
  const pages = [
    { path: '/', title: copy.homeTitle, description: copy.homeDescription },
    { path: '/cheatsheet', title: copy.cheatTitle, description: copy.cheatDescription },
    { path: '/chaos', title: copy.chaosTitle, description: copy.chaosDescription },
    { path: '/daily', title: copy.dailyTitle, description: '' },
    { path: '/notebook', title: copy.notebookTitle, description: '' },
    ...(locale === 'en' ? enCases : ptCases).map((entry) => ({
      path: '/case/' + entry.id,
      title: entry.title + ' · SDPD',
      description: CATEGORIES.some((category) => category.range[0] === entry.number) ? entry.subtitle : '',
    })),
  ];
  return pages.map((page) => ({ ...page, indexable: Boolean(page.description) }));
}
