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
  { file: 'tarjetas-digitales/index.html', canonical: 'https://aliadosoft.com/tarjetas-digitales/' },
  { file: 'proyectos/index.html', canonical: 'https://aliadosoft.com/proyectos/' },
  { file: 'automatizar/index.html', canonical: 'https://aliadosoft.com/automatizar/' }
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

test('All commercial pages have valid canonicals, robots, unique titles/descriptions, unique H1, JSON-LD, consent-gated GA4, official WhatsApp, and zero dead anchors', () => {
  const titles = new Set();
  const descriptions = new Set();
  const sitemapXml = readFileSync(join(ROOT, 'sitemap.xml'), 'utf-8');
  const robotsTxt = readFileSync(join(ROOT, 'robots.txt'), 'utf-8');

  assert.match(robotsTxt, /Allow:\s*\//);
  assert.match(robotsTxt, /Disallow:\s*\/cdn-cgi\//);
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

    const h1Tags = html.match(/<h1\b[^>]*>/gi) || [];
    assert.equal(h1Tags.length, 1, `Expected exactly 1 <h1> in ${page.file}, found ${h1Tags.length}`);

    assert.doesNotMatch(
      html,
      /<script[^>]+src="https:\/\/www\.googletagmanager\.com\/gtag\/js/i,
      `Unconditional gtag.js script found without consent-gate in ${page.file}`
    );

    const unwrappedMailto = html.replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/gi, '');
    assert.doesNotMatch(
      unwrappedMailto,
      /<a\b[^>]*href=["']mailto:/i,
      `Unwrapped mailto link (will trigger Cloudflare /cdn-cgi/l/email-protection 404) in ${page.file}`
    );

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

test('Wave 001 Frente C: /proyectos/, /automatizar/, FAQ parity, Wompi/COP odontología, CLS img dimensions, and uniform consent-gated GA4', () => {
  const sitemapXml = readFileSync(join(ROOT, 'sitemap.xml'), 'utf-8');
  const llmsTxt = readFileSync(join(ROOT, 'llms.txt'), 'utf-8');
  assert.ok(sitemapXml.includes('<loc>https://aliadosoft.com/proyectos/</loc>'), 'Missing /proyectos/ in sitemap.xml');
  assert.ok(llmsTxt.includes('https://aliadosoft.com/proyectos/'), 'Missing /proyectos/ in llms.txt');
  assert.ok(llmsTxt.includes('https://aliadosoft.com/automatizar/'), 'Missing /automatizar/ in llms.txt');

  const proyectosHtml = readFileSync(join(ROOT, 'proyectos/index.html'), 'utf-8');
  assert.doesNotMatch(proyectosHtml, /ALIADOSOFT\.CO|AliadoSoft/, 'Brand typo in /proyectos/');
  assert.ok(proyectosHtml.includes('ALIADO SOFT'), 'Missing corrected ALIADO SOFT brand in /proyectos/');
  assert.ok(proyectosHtml.includes('/assets/js/proyectos-lazy-video.js'), 'Missing lazy-video script in /proyectos/');
  assert.doesNotMatch(proyectosHtml, /<h4\b/i, 'Heading jump to <h4> in /proyectos/');
  const proyectosVideos = proyectosHtml.match(/<video\b[^>]*>/gi) || [];
  assert.equal(proyectosVideos.length, 12, 'Expected 12 demo videos in /proyectos/');
  for (const pv of proyectosVideos) {
    assert.ok(pv.includes('preload="none"'), `Expected preload="none" on /proyectos/ video: ${pv}`);
    assert.ok(!/\bautoplay\b/i.test(pv), `Expected no eager autoplay on /proyectos/ video: ${pv}`);
  }
  for (const demoSlug of ['barberia', 'inmobiliaria', 'firma-profesional', 'lavadero', 'concesionario', 'alquiler-maquinaria']) {
    assert.ok(
      proyectosHtml.includes(`https://aliadosoft-commerce-factory.pages.dev/demos/${demoSlug}/`),
      `Missing live demo link for ${demoSlug} in /proyectos/`
    );
  }

  const automatizarHtml = readFileSync(join(ROOT, 'automatizar/index.html'), 'utf-8');
  assert.ok(automatizarHtml.includes('URLSearchParams(window.location.search)'), 'Missing URLSearchParams vertical prefill in /automatizar/');
  assert.ok(automatizarHtml.includes("odontologia: 'odontologia'"), 'Missing odontologia vertical alias in /automatizar/');

  const homeHtml = readFileSync(join(ROOT, 'index.html'), 'utf-8');
  assert.ok(homeHtml.includes('href="/proyectos/"'), 'Missing /proyectos/ nav/footer link on homepage');
  assert.ok(homeHtml.includes('id="preguntas-frecuentes"'), 'Missing visible FAQ section on homepage');
  assert.ok(homeHtml.includes('¿Cómo funciona la prueba gratis de 15 días en automatización e IA?'), 'Missing FAQ 1 on homepage');
  assert.ok(homeHtml.includes('¿Qué sectores pueden automatizar su operación con Aliado Soft?'), 'Missing FAQ 5 on homepage');

  const agenciasHtml = readFileSync(join(ROOT, 'aliados-agencias/index.html'), 'utf-8');
  assert.ok(agenciasHtml.includes('href="/proyectos/"'), 'Missing /proyectos/ nav/footer link on aliados-agencias');
  assert.ok(agenciasHtml.includes('¿Qué tipo de proyectos técnicos podemos delegar en Aliado Soft?'), 'Missing 4th visible FAQ item on aliados-agencias');

  const odontoHtml = readFileSync(join(ROOT, 'software-para-odontologias/index.html'), 'utf-8');
  assert.ok(odontoHtml.includes('Wompi'), 'Missing Wompi anticipos mention on odontologias');
  assert.ok(odontoHtml.includes('/automatizar/?vertical=odontologia'), 'Missing /automatizar/?vertical=odontologia CTA');
  const odontoTitle = odontoHtml.match(/<title>([^<]+)<\/title>/i)[1].trim();
  assert.ok(odontoTitle.length <= 60, `Odontologia title length ${odontoTitle.length} > 60`);
  const odontoH2s = [...odontoHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.equal(new Set(odontoH2s).size, odontoH2s.length, 'Duplicate <h2> headings found in software-para-odontologias');

  const agenciasTitle = agenciasHtml.match(/<title>([^<]+)<\/title>/i)[1].trim();
  assert.ok(agenciasTitle.length <= 60, `Aliados-agencias title length ${agenciasTitle.length} > 60`);
  assert.ok(agenciasHtml.includes('name="twitter:card"'), 'Missing twitter:card on aliados-agencias');

  const webHtml = readFileSync(join(ROOT, 'desarrollo-web/index.html'), 'utf-8');
  assert.ok(webHtml.includes('href="/proyectos/"'), 'Missing /proyectos/ nav/footer link on desarrollo-web');
  const webTitle = webHtml.match(/<title>([^<]+)<\/title>/i)[1].trim();
  assert.ok(webTitle.length <= 60, `Desarrollo web title length ${webTitle.length} > 60`);
  for (const img of webHtml.match(/<img\b[^>]*>/gi) || []) {
    assert.ok(/\bwidth="\d+"/i.test(img) && /\bheight="\d+"/i.test(img), `Missing explicit width/height on img in desarrollo-web: ${img}`);
  }

  for (const extraFile of ['es/index.html', 'en/index.html', '404.html']) {
    const extraHtml = readFileSync(join(ROOT, extraFile), 'utf-8');
    assert.doesNotMatch(
      extraHtml,
      /<script[^>]+src="https:\/\/www\.googletagmanager\.com\/gtag\/js/i,
      `Unconditional gtag.js script found without consent-gate in ${extraFile}`
    );
    assert.ok(extraHtml.includes('/assets/js/ga4-consent.js'), `Missing consent-gated GA4 loader in ${extraFile}`);
  }
});
