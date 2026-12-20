import { shareCard } from './share-card.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { locales, localizedPath, origin, routesFor, renderPublicPage } from '../dist-ssr/renderPublicPage.js';

const template = readFileSync('dist/index.html', 'utf8').replace(
  /<noscript>[\s\S]*?<\/noscript>/,
  '<noscript><style>#root [style*="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript>',
);
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const previewUrl = process.env.CF_PAGES_URL;
// Only non-production Pages branches should advertise a pages.dev image.
const pagesBranch = process.env.CF_PAGES_BRANCH;
const imageOrigin = pagesBranch && pagesBranch !== 'master'
  && /^https:\/\/[a-z0-9-]+\.sdpd\.pages\.dev$/.test(previewUrl ?? '')
  ? previewUrl
  : origin;
const urls = [];

for (const locale of locales) {
  for (const page of routesFor(locale)) {
    const path = localizedPath(page.path, locale);
    const url = origin + path;
    const isPublicCase = page.indexable && page.path.startsWith('/case/');
    const incident = isPublicCase
      ? JSON.parse(readFileSync(`src/data/cases/${locale === 'pt-BR' ? 'pt-BR/' : ''}${page.path.split('/').pop()}.json`, 'utf8'))
      : undefined;
    const alternate = page.indexable
      ? locales.map((language) => `<link rel="alternate" hreflang="${language}" href="${origin + localizedPath(page.path, language)}">`).join('\n    ')
      : '<meta name="robots" content="noindex,follow">';
    const schema = page.path === '/' ? `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'SDPD',
      url,
      description: page.description,
      sameAs: 'https://github.com/olucasandrade/sdpd',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    })}</script>` : '';
    const language = locale === 'pt-BR' ? 'pt-br' : 'en';
    const key = page.path.split('/').pop() || 'home';
    const title = page.path.startsWith('/case/')
      ? `SDPD · ${locale === 'pt-BR' ? 'Caso' : 'Case'} ${key.slice(5)}`
      : page.title;
    const socialDescription = page.description || (locale === 'pt-BR'
      ? 'Investigue falhas de sistemas distribuídos no SDPD.'
      : 'Investigate distributed-systems failures in SDPD.');
    const html = template
      .replace(/<!-- share-card:start -->[\s\S]*?<!-- share-card:end -->/,
        () => shareCard(`${language}-${key}`, imageOrigin, escape))
      .replace('<meta property="og:type"', `<meta property="og:locale" content="${locale === 'pt-BR' ? 'pt_BR' : 'en_US'}">
    <meta property="og:type"`)
      .replace('<html lang="en">', `<html lang="${locale}">`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`)
      .replace(/(name="(?:description|twitter:description|twitter:title)"|property="og:(?:title|description|url)") content="[^"]*"/g,
        (_, attr) => `${attr} content="${escape(attr.includes('description') ? (attr === 'name="description"' ? page.description : socialDescription) : attr.includes('url') ? url : title)}"`)
      .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}">\n    ${alternate}\n    ${schema}\n    ${page.indexable ? '<meta name="robots" content="index,follow">' : ''}`)
      .replace('<div id="root"></div>', () => `<div id="root">${page.indexable ? renderPublicPage(page.path, locale, incident) : ''}</div>`);

    const output = path.endsWith('/') ? `dist${path}index.html` : `dist${path}.html`;
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, html);
    if (page.indexable) urls.push(url);
  }
}

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync('dist/404.html', '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found · SDPD</title><h1>Page not found</h1><p><a href="/">Return to SDPD</a></p></html>\n');
