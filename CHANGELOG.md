# Changelog — ALIADO SOFT (`felip-cyber`)

Todos los cambios notables de este repositorio se documentan siguiendo el ciclo **ALIADO SOFT — Engineering Delivery Lifecycle**.

## [2026-12-04] — P1: Arquitectura Multipágina SEO (5 Páginas de Servicios)

### Agregado
- **Activos Compartidos (HTML5/CSS3/Vanilla JS):** `assets/css/service-pages.css` y `assets/js/service-pages.js` (Clean White + `#ff5500`, responsive `390x844` / `840x1180` / `1280x800`, navegación móvil accesible con soporte `Escape`, acordeón FAQ y breadcrumbs).
- **5 Páginas de Servicios SEO (intenciones diferenciadas, sin canibalización):**
  - `/software-a-medida/` (`software-a-medida/index.html`)
  - `/desarrollo-web/` (`desarrollo-web/index.html`)
  - `/automatizacion-empresarial/` (`automatizacion-empresarial/index.html`)
  - `/inteligencia-artificial/` (`inteligencia-artificial/index.html`)
  - `/sistemas-pos/` (`sistemas-pos/index.html`)
- **SEO Técnico y Enlazado Interno:** Titles/descriptions únicos, `lang="es-CO"`, canonicals autorreferenciadas, Open Graph/Twitter Cards, JSON-LD `@graph` (`Service` vinculado a `#organization` + `BreadcrumbList` + `FAQPage`), enlaces contextuales desde `index.html` (`#servicios` + footer) y `sitemap.xml` actualizado con las 6 URLs canónicas.

## [2026-12-04] — Cumplimiento Legal, Privacidad, Cookies y Minimización de Datos

### Agregado / Cumplimiento Normativo (Colombia)
- **Centro Legal (`#legal-modal`)**: Modal accesible con 5 pestañas: Términos y Condiciones (Ley 527/1999, Ley 23/1982), Política de Privacidad / Habeas Data (Ley 1581/2012, Decreto 1377/2013), Política de Cookies, Política de Reembolso y Retracto (Art. 47 y 51 Ley 1480/2011) y Registro de Aceptación.
- **Banner y Preferencias de Cookies (`#cookie-banner`)**: Gestión explícita (`Aceptar todas` / `Solo esenciales`) y enlace persistente en footer (`Preferencias de Cookies`).
- **Dos Casillas Separadas en `#contact-form`**: Casilla 1 obligatoria (T&C, Privacidad y Reembolso) y Casilla 2 opcional (comunicaciones comerciales Ley 2300/2023), ninguna pre-marcada.
- **Registro de Consentimiento**: Generación de constancia con ID único (`AS-...`), fecha/hora ISO, canal y versión de políticas (`2026-12-04`) almacenada en `localStorage` (exportable `.json`) y adjuntada en los mensajes enviados por WhatsApp y Correo.
- **Minimización de Datos**: Reducción de campos obligatorios en `#contact-form` a solo Nombre, WhatsApp, Problema y Descripción (Correo y Empresa/Negocio opcionales).
- **Auditoría de Medios y Cumplimiento**: Inventario de derechos de los 21 activos locales y matriz legal en `docs/LEGAL_COMPLIANCE_AND_MEDIA_RIGHTS.md`; limpieza de `https://images.unsplash.com` no utilizado en `_headers`.

## [2026-12-04] — Integración KronoSport, SEO y Cierre IP Shield

### Agregado
- **Caso de Solución KronoSport**: Integración del caso de éxito `KronoSport` en el spotlight interactivo, cuadrícula de soluciones y modal de ficha técnica con enlace directo a la demo en vivo (`https://florez-sport.vercel.app/`).
- **Activos Multimedia**: Incorporación de `assets/projects/kronosport/hero.jpg` (77.5 KB) y `assets/videos/demos/demo_kronosport.mp4` (2.73 MB).
- **Pilares de Solución y PSV**: Sección de 4 pilares (`DIGITALIZAMOS`, `AUTOMATIZAMOS`, `OPTIMIZAMOS`, `ACOMPAÑAMOS`) y resumen estructurado Problema / Solución / Valor en tarjetas y spotlight.

### Mejorado / Seguridad (IP Shield)
- **Prevención Tabnabbing (`rel="noopener noreferrer"`)**: Añadido `rel="noopener noreferrer"` al enlace dinámico `"Probar Demo en Vivo"` generado en el modal de proyectos (`index.html`).
- **SEO Técnico**: Actualización de `<title>`, `<meta name="description">`, `<link rel="canonical" href="https://aliadosoft.com/">`, Open Graph / Twitter Cards y fecha `<lastmod>2026-12-03</lastmod>` en `sitemap.xml`.
- **Validación**: `0` errores de consola, `0` peticiones fallidas (`33` solicitudes locales verificadas), `0` desbordamiento horizontal en Desktop (`1280x800`), Tablet (`840x1180`) y Móvil (`390x844`), `0` archivos `.map` y `0` secretos expuestos.

### Riesgos Residuales Documentados
- **HTML/CSS/JS Inline y CSP `'unsafe-inline'`**: Al ser un sitio estático de un solo archivo (`index.html`), el CSS/JS inline permanece legible en el navegador y `_headers` mantiene `'unsafe-inline'` en `script-src` y `style-src` (mitigable a futuro extrayendo JS/CSS a archivos externos con hash/nonce).
- **Estilos/Fuentes Externas sin SRI**: Google Fonts y FontAwesome (`cdnjs.cloudflare.com`) se cargan sin `integrity` (mitigado parcialmente por CSP restrictivo).
