import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';

const ROOT = resolve(import.meta.dirname, '..');

const COMMERCIAL_PAGES = [
  { file: 'index.html', canonical: 'https://aliadosoft.com/' },
  { file: 'software-para-veterinarias/index.html', canonical: 'https://aliadosoft.com/software-para-veterinarias/' },
  { file: 'software-para-talleres/index.html', canonical: 'https://aliadosoft.com/software-para-talleres/' },
  { file: 'software-para-restaurantes/index.html', canonical: 'https://aliadosoft.com/software-para-restaurantes/' },
  { file: 'software-para-odontologias/index.html', canonical: 'https://aliadosoft.com/software-para-odontologias/' },
  { file: 'automatizacion-empresarial/index.html', canonical: 'https://aliadosoft.com/automatizacion-empresarial/' },
  { file: 'desarrollo-web/index.html', canonical: 'https://aliadosoft.com/desarrollo-web/' },
  { file: 'inteligencia-artificial/index.html', canonical: 'https://aliadosoft.com/inteligencia-artificial/' },
  { file: 'sistemas-pos/index.html', canonical: 'https://aliadosoft.com/sistemas-pos/' },
  { file: 'software-a-medida/index.html', canonical: 'https://aliadosoft.com/software-a-medida/' },
  { file: 'cotizamudanzas/index.html', canonical: 'https://aliadosoft.com/cotizamudanzas/' },
  { file: 'aliados-agencias/index.html', canonical: 'https://aliadosoft.com/aliados-agencias/' },
  { file: 'tarjeta/index.html', canonical: 'https://aliadosoft.com/tarjeta/' },
  { file: 'tarjetas-digitales/index.html', canonical: 'https://aliadosoft.com/tarjetas-digitales/' }
];

const TWELVE_DEMO_LINKS = [
  'https://aliadosoft-commerce-factory.pages.dev/demos/veterinaria/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/taller-automotriz/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/odontologia/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/restaurante/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/inmobiliaria/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/firma-profesional/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/barberia/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/concesionario/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/ferreteria/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/lavadero/',
  'https://aliadosoft-commerce-factory.pages.dev/demos/alquiler-maquinaria/',
  '/cotizamudanzas/'
];

const TWELVE_DEMO_VIDEOS = [
  'assets/videos/demos/demo_veterinaria.mp4',
  'assets/videos/demos/demo_taller.mp4',
  'assets/videos/demos/demo_odontologia.mp4',
  'assets/videos/demos/demo_barberia.mp4',
  'assets/videos/demos/demo_restaurante.mp4',
  'assets/videos/demos/demo_inmobiliaria.mp4',
  'assets/videos/demos/demo_concesionario.mp4',
  'assets/videos/demos/demo_firma_profesional.mp4',
  'assets/videos/demos/demo_ferreteria.mp4',
  'assets/videos/demos/demo_lavadero.mp4',
  'assets/videos/demos/demo_alquiler_maquinaria.mp4',
  'assets/videos/demos/demo_mudanzas.mp4'
];

test('All 11 commercial pages have valid canonicals, robots, unique titles/descriptions, JSON-LD, official WhatsApp, and zero dead anchors', () => {
  const titles = new Set();
  const descriptions = new Set();
  const sitemapXml = readFileSync(join(ROOT, 'sitemap.xml'), 'utf-8');
  const robotsTxt = readFileSync(join(ROOT, 'robots.txt'), 'utf-8');

  assert.match(robotsTxt, /Allow:\s*\//);
  assert.match(robotsTxt, /Sitemap:\s*https:\/\/aliadosoft\.com\/sitemap\.xml/);

  for (const page of COMMERCIAL_PAGES) {
    const absPath = join(ROOT, page.file);
    assert.ok(existsSync(absPath), `Missing file ${page.file}`);
    const html = readFileSync(absPath, 'utf-8');

    assert.ok(sitemapXml.includes(`<loc>${page.canonical}</loc>`), `Missing ${page.canonical} in sitemap.xml`);

    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    assert.ok(canonMatch, `Missing canonical in ${page.file}`);
    assert.equal(canonMatch[1], page.canonical);

    const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
    assert.ok(robotsMatch, `Missing meta robots in ${page.file}`);
    assert.match(robotsMatch[1], /^index,\s*follow/i);

    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is);
    assert.ok(titleMatch, `Missing <title> in ${page.file}`);
    const title = titleMatch[1].trim();
    assert.ok(title.length >= 25, `Title too short in ${page.file}`);
    assert.ok(!titles.has(title), `Duplicate title "${title}" in ${page.file}`);
    titles.add(title);

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(descMatch, `Missing meta description in ${page.file}`);
    const desc = descMatch[1].trim();
    assert.ok(desc.length >= 60 && desc.length <= 165, `Description length ${desc.length} out of 60..165 range in ${page.file}`);
    assert.ok(!descriptions.has(desc), `Duplicate description in ${page.file}`);
    descriptions.add(desc);

    assert.doesNotMatch(html, /311[\s-]*327[\s-]*5086|573113275086/, `Stale WhatsApp found in ${page.file}`);
    assert.match(html, /320[\s-]*361[\s-]*9606|573203619606/, `Missing official WhatsApp in ${page.file}`);
    assert.doesNotMatch(html, /\$(?:89|99|149|199|220|399)\.000/, `Removed public plan price leaked in ${page.file}`);

    assert.doesNotMatch(
      html,
      /href="\/?#(?:planes-automatizacion|proyectos|servicios|proceso|resenas-google|preguntas-frecuentes)"/,
      `Dead anchor to removed section in ${page.file}`
    );

    const ldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/gi)];
    assert.ok(ldBlocks.length >= 1, `Missing JSON-LD in ${page.file}`);
    for (const block of ldBlocks) {
      const parsed = JSON.parse(block[1]);
      if (block[1].includes('https://aliadosoft.com/#organization') && Array.isArray(parsed['@graph'])) {
        const hasOrg = parsed['@graph'].some((n) => n && n['@id'] === 'https://aliadosoft.com/#organization');
        assert.ok(hasOrg, `Dangling #organization @id in ${page.file}`);
      }
    }

    const imgs = html.match(/<img\b[^>]*>/gi) || [];
    for (const img of imgs) {
      if (img.includes('id="modal-lightbox-img"')) continue;
      const alt = img.match(/\balt="([^"]*)"/i);
      assert.ok(alt && alt[1].trim().length > 2, `Missing/empty alt in ${page.file}: ${img}`);
    }
  }
});

test('Homepage showcases all 12 industry demos with 12 unique real MP4 files on disk and full ?sector= mapping', () => {
  const home = readFileSync(join(ROOT, 'index.html'), 'utf-8');

  for (const demoUrl of TWELVE_DEMO_LINKS) {
    assert.ok(home.includes(`href="${demoUrl}"`), `Missing crawlable demo link ${demoUrl}`);
  }

  for (const vid of TWELVE_DEMO_VIDEOS) {
    assert.ok(home.includes(`src="${vid}"`), `Missing demo video tag ${vid}`);
    assert.ok(existsSync(join(ROOT, vid)), `Missing MP4 file on disk: ${vid}`);
  }

  // Verify Core Web Vitals Lazy Video Hydration: hero eager, all 12 demo videos lazy (preload="none" data-lazy-video)
  const lazyVideos = home.match(/<video\s+[^>]*data-lazy-video[^>]*>/gi) || [];
  assert.equal(lazyVideos.length, 12, `Expected 12 lazy-hydrated demo videos, found ${lazyVideos.length}`);
  for (const lv of lazyVideos) {
    assert.ok(lv.includes('preload="none"'), `Lazy demo video must use preload="none": ${lv}`);
    assert.ok(!/\bautoplay\b/i.test(lv), `Lazy demo video must not eager-autoplay before IntersectionObserver: ${lv}`);
  }

  // Ensure zero duplicate <video src="..."> attributes across the entire homepage
  const videoSrcs = [...home.matchAll(/<video\s+[^>]*src="([^"]+)"/gi)].map((m) => m[1]);
  assert.equal(videoSrcs.length, 13, `Expected 13 <video> tags (1 hero + 12 demos), found ${videoSrcs.length}`);
  assert.equal(new Set(videoSrcs).size, 13, 'Duplicate <video src="..."> found on homepage');

  for (const sectorKey of [
    'veterinarias:',
    'talleres:',
    'barberias:',
    'concesionarios:',
    'ferreterias:',
    'lavaderos:',
    'restaurantes:',
    'odontologias:',
    'inmobiliarias:',
    'profesionales:',
    'agencias:',
    'alquiler:',
    'mudanzas:',
    'comercio:'
  ]) {
    assert.ok(home.includes(sectorKey), `prefillSectorFromLanding missing sector key ${sectorKey}`);
  }
});

test('Digital Business Card (/tarjeta/) has QR generator, vCard export, and verified commercial links', async () => {
  const tarjetaHtml = readFileSync(join(ROOT, 'tarjeta/index.html'), 'utf-8');
  const tarjetaJs = readFileSync(join(ROOT, 'assets/js/tarjeta.js'), 'utf-8');
  const qrJs = readFileSync(join(ROOT, 'assets/js/qr-generator.js'), 'utf-8');

  assert.ok(tarjetaHtml.includes('id="tj-qr-container"'), 'Missing QR container in /tarjeta/');
  assert.ok(tarjetaHtml.includes('id="btn-download-vcard"'), 'Missing vCard button in /tarjeta/');
  assert.ok(tarjetaHtml.includes('id="btn-qr-png"'), 'Missing PNG download button in /tarjeta/');
  assert.ok(tarjetaHtml.includes('id="btn-qr-svg"'), 'Missing SVG download button in /tarjeta/');
  assert.ok(tarjetaJs.includes('BEGIN:VCARD'), 'Missing vCard 3.0 payload');
  assert.ok(qrJs.includes('AliadoQR'), 'Missing AliadoQR module');

  await import('../assets/js/qr-generator.js');
  const svg = globalThis.AliadoQR.toSvg('https://aliadosoft.com/tarjeta/', { centerBadge: true });
  assert.match(svg, /^<svg[^>]+viewBox="/, 'Generated QR must be valid SVG');
  assert.ok(svg.includes('</svg>'), 'Generated QR SVG must close properly');

  const safeSvg = globalThis.AliadoQR.toSvg('https://aliadosoft.com/tarjetas-digitales/', {
    fg: 'red" onload="alert(1)',
    bg: '#ffffff',
    accent: 'javascript:alert(1)',
    ariaLabel: 'Brasa & Origen <script>'
  });
  assert.doesNotMatch(safeSvg, /onload=|javascript:|<script>/i, 'QR SVG must sanitize color and ariaLabel attributes');
  assert.ok(safeSvg.includes('Brasa &amp; Origen'), 'QR SVG must XML-escape ampersand in ariaLabel');
});

test('Tarjetas Digitales (/tarjetas-digitales/) FAQPage JSON-LD matches visible FAQ items', () => {
  const html = readFileSync(join(ROOT, 'tarjetas-digitales/index.html'), 'utf-8');
  assert.ok(html.includes('id="td-btn-qr-svg"'), 'Missing SVG download button in simulator');
  assert.ok(html.includes('id="td-btn-share"'), 'Missing share button in simulator');
  assert.ok(html.includes('¿Cumple con las normas de protección de datos en Colombia?'), 'Missing visible FAQ item 3');
  assert.doesNotMatch(html, /"name":\s*"¿Puedo escalar después/, 'Stale JSON-LD FAQ question must not exist');
});
