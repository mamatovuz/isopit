import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { site } from './src/config/site.ts';
import uz from './src/i18n/uz.json' with { type: 'json' };

const SITE_URL = site.url.replace(/\/+$/, '');

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** schema.org LocalBusiness built from src/config/site.ts */
function localBusinessJsonLd() {
  const a = site.address.uz;
  const landmark = a.landmark.replace(/[“”«»"]/g, '');
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'Store'],
    '@id': `${SITE_URL}/#store`,
    name: site.name,
    alternateName: `${site.name} — ${uz.hero.tagline}`,
    description: uz.meta.description,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/og-image.jpg`,
    telephone: site.phones[0].e164,
    contactPoint: site.phones.map((p) => ({
      '@type': 'ContactPoint',
      telephone: p.e164,
      contactType: 'customer service',
      areaServed: 'UZ',
      availableLanguage: ['uz', 'ru'],
    })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${a.district}, ${a.street}, ${landmark}`,
      addressLocality: a.city,
      addressRegion: a.city,
      addressCountry: 'UZ',
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: `https://www.google.com/maps?q=${site.geo.lat},${site.geo.lng}`,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'https://schema.org/Monday',
          'https://schema.org/Tuesday',
          'https://schema.org/Wednesday',
          'https://schema.org/Thursday',
          'https://schema.org/Friday',
          'https://schema.org/Saturday',
          'https://schema.org/Sunday',
        ],
        opens: site.hours.open,
        closes: site.hours.close,
      },
    ],
    areaServed: { '@type': 'City', name: 'Tashkent' },
    currenciesAccepted: 'UZS',
    sameAs: [site.ozon.url],
  };
}

/** Injects title/description/JSON-LD into index.html and emits sitemap.xml + robots.txt. */
function seo(): Plugin {
  return {
    name: 'iso-pit-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const json = JSON.stringify(localBusinessJsonLd()).replace(/</g, '\\u003c');
        const a = site.address.uz;
        const noscript = `<noscript><p style="padding:1rem;color:#fff;background:#0a0a0a">${escapeHtml(
          `${site.name} — ${uz.hero.tagline}. ${a.district}, ${a.street}, ${a.landmark}. ${site.phones
            .map((p) => p.label)
            .join(', ')}. ${site.hours.open}–${site.hours.close}.`,
        )}</p></noscript>`;
        return html
          .replaceAll('__SITE_URL__', SITE_URL)
          .replaceAll('__TITLE__', escapeHtml(uz.meta.title))
          .replaceAll('__DESCRIPTION__', escapeHtml(uz.meta.description))
          .replace('<!-- __JSON_LD__ -->', `<script type="application/ld+json">${json}</script>`)
          .replace('<!-- __NOSCRIPT__ -->', noscript);
      },
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
      });
    },
  };
}

/** Preloads the Latin subsets of both variable fonts (hashed names are only known after bundling). */
function preloadFonts(): Plugin {
  return {
    name: 'iso-pit-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const tags = Object.keys(ctx.bundle)
          .filter((file) => /(oswald|manrope)-latin-wght-normal[^/]*\.woff2$/.test(file))
          .map(
            (file) =>
              `<link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin>`,
          )
          .join('\n    ');
        return html.replace('</title>', `</title>\n    ${tags}`);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo(), preloadFonts()],
  // only used by the build-time prerender (src/entry-prerender.tsx)
  ssr: { noExternal: true },
  build: {
    target: 'es2022',
    cssMinify: true,
    assetsInlineLimit: 0,
    // three.js (the 3D product stage) is one ~560 kB chunk (~140 kB gzip), loaded on
    // demand only when the "Nima sotamiz" section mounts — never on first paint
    chunkSizeWarningLimit: 600,
  },
});
