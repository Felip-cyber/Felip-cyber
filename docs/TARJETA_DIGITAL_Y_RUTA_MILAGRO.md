# Tarjeta Digital Inteligente (`/tarjeta/`) y Evaluación Ruta Milagro — Aliado Soft

**Fecha:** 2026-12-27  
**Responsable:** CTO Operativo (AI Workforce)  
**Estado:** Implementado y en validación local (pendiente aprobación del Fundador para `commit`/`push`/despliegue a producción)

---

## 1. Investigación: iNNpulsa Colombia — Ruta Milagro, Encadenamientos Productivos y LOGYCA

### 1.1 Resumen del Programa de Referencia
- **Entidades:** Ministerio de Comercio, Industria y Turismo (MinCIT), **iNNpulsa Colombia** (`https://www.innpulsacolombia.com/`) y **LOGYCA / ASOCIACIÓN**.
- **Iniciativa:** Estrategia **Ruta Milagro – Encadenamientos Productivos** y la convocatoria de **Servicios Complementarios Logísticos, de Colaboración y Códigos de Barras** (articulada con *EnCadena, mejores proveedores*).
- **Beneficios identificados:**
  1. **Tarjeta de presentación digital sin costo** con código QR para compartir datos clave del negocio con clientes, proveedores y aliados.
  2. **Códigos de barras bajo estándar internacional GS1** (GTIN-13, GS1-128, GLN).
  3. **Plataforma LOGYCA / COLABORA** (para micro y pequeñas empresas) para sincronizar portafolio con cadenas comerciales.
  4. **Asesoría LOGYCA / CRECEMYPE** y autodiagnósticos de madurez logística y colaboración.

### 1.2 Requisitos Oficiales de Participación
1. Ser **MiPyme o unidad productiva** legalmente constituida en Colombia (Decreto 957 de 2019), de cualquier sector habilitado en los Términos de Referencia (TDR).
2. **No ser miembro activo** de LOGYCA / ASOCIACIÓN (o tener vinculación inactiva).
3. No estar inhabilitado por el mecanismo de sondeo de Colombia Productiva y LOGYCA.
4. Adjuntar **carta de compromiso** firmada por el representante legal.
5. Postularse directamente en el portal oficial: `https://convocatorias.innpulsacolombia.com/`.

### 1.3 Evaluación de Elegibilidad de Aliado Soft
- **¿Puede participar como empresa de servicios tecnológicos?**  
  **Sí**, siempre que esté formalmente constituida ante Cámara de Comercio (RUES) y cumpla los TDR de la cohorte vigente en `convocatorias.innpulsacolombia.com`. Como empresa de software, automatización e IA, Aliado Soft puede participar tanto para fortalecer su propio perfil comercial/encadenamiento como para posicionarse como proveedor tecnológico ante empresas ancla y otras MiPymes.
- **Información empresarial verificada lista para postulación:**
  - **Nombre comercial:** Aliado Soft
  - **Sitio web:** `https://aliadosoft.com/`
  - **Tarjeta digital oficial:** `https://aliadosoft.com/tarjeta/`
  - **WhatsApp empresarial:** `+57 320 361 9606`
  - **Correo corporativo:** `contacto@aliadosoft.com`
  - **Líneas de servicio:** Software a medida, Desarrollo web, Automatización empresarial, Inteligencia Artificial, Sistemas POS y Soluciones B2B / Marca blanca.
  - **Portafolio demostrable:** 12 demos funcionales en vivo por industria + CotizaMudanzas SaaS.
- **Documentos y datos faltantes (requieren aporte del Representante Legal, sin inventar datos):**
  - Número de NIT y razón social exacta registrada.
  - Certificado de Existencia y Representación Legal / Matrícula Mercantil (RUES) vigente.
  - RUT actualizado.
  - Cédula de ciudadanía del representante legal.
  - Clasificación por ingresos anuales en UVT (Decreto 957 de 2019).
  - Carta de compromiso firmada para la convocatoria específica.

### 1.4 Programas Equivalentes y Futuras Oportunidades (si la cohorte está cerrada)
1. **Emprendimiento Digital (MinTIC + iNNpulsa):** Mentoría especializada y escalamiento comercial para empresas digitales con producto validado.
2. **Centros de Reindustrialización ZASCA / ZASCA Tecnologías (iNNpulsa):** Apropiación tecnológica y conexión con cadenas de valor regionales.
3. **Fábricas de Productividad y Sostenibilidad (MinCIT / iNNpulsa):** Asistencia técnica especializada para empresas de manufactura, agroindustria o servicios (requiere mínimo 2 años de constitución y 4 personas vinculadas).
4. **Territorios Clúster y EnCadena:** Articulación con clústeres regionales y empresas ancla.

---

## 2. Arquitectura Implementada — Tarjeta Digital (`/tarjeta/`)

### 2.1 Archivos Creados y Modificados
- **Creados:**
  - `tarjeta/index.html` — Página pública canónica (`https://aliadosoft.com/tarjeta/`), responsive, accesible, con SEO/Open Graph/Schema.org (`Organization`, `WebPage`, `BreadcrumbList`, `ContactPoint`).
  - `assets/css/tarjeta.css` — Estilos alineados al sistema visual de Aliado Soft (`#ffffff`, `#f8fafc`, `#0f172a`, `#ff5500`, `Poppins` + `Plus Jakarta Sans`).
  - `assets/js/qr-generator.js` — Generador QR ISO/IEC 18004 autónomo en JavaScript puro (modo Byte, Corrección de Error Nivel H, soporte de emblema central, 0 dependencias externas y 100% compatible con la política CSP `'self'` de `_headers`).
  - `assets/js/tarjeta.js` — Controlador de exportación QR en **SVG** (`aliadosoft-tarjeta-qr.svg`) y **PNG** (`aliadosoft-tarjeta-qr.png` a `1024×1220 px`), descarga de contacto **vCard 3.0** (`AliadoSoft-Contacto.vcf`), compartir nativo / WhatsApp, copia de URL y eventos GA4 sin PII (`card_view`, `qr_download_png`, `qr_download_svg`, `vcard_download`, `card_share`, `card_url_copy`).
- **Modificados:**
  - `index.html` — Enlace a `/tarjeta/` integrado en el menú `Soluciones`, drawer móvil y footer.
  - `sitemap.xml` — Agregada URL `https://aliadosoft.com/tarjeta/`.
  - `llms.txt` — Agregada referencia oficial a la Tarjeta Digital.
  - `tests/seo-conversion-check.test.mjs` — Validación SEO/conversión ampliada a `/tarjeta/index.html` + prueba unitaria del generador QR y exportaciones.

### 2.2 Seguridad y Cumplimiento (Ley 1581 de 2012)
- Solo expone información corporativa pública autorizada (sin teléfonos personales ni secretos).
- Sin llamadas a APIs externas de QR de pago ni scripts no autorizados por `_headers`.
- Analítica mediante `assets/js/growth-attribution.js` libre de PII.

### 2.3 Mantenimiento
- Para actualizar datos de contacto o servicios de la tarjeta, editar `tarjeta/index.html` y las constantes en la cabecera de `assets/js/tarjeta.js` (`CARD_URL`, `WHATSAPP_NUMBER`, `EMAIL`), y ejecutar `node --test tests/seo-conversion-check.test.mjs`.

---

## 3. Release Engineering, Seguridad y Procedimiento de Despliegue / Rollback

### 3.1 Validación Independiente Ejecutada (2026-12-27)
- **Pruebas automatizadas (`tests/seo-conversion-check.test.mjs`):** `3/3` aprobadas (SEO, canonical, JSON-LD, WhatsApp oficial, QR SVG).
- **Auditoría QR con doble decodificador independiente (`OpenCV QRCodeDetector` + `jsQR`):** `100%` de lectura exitosa de `https://aliadosoft.com/tarjeta/` en 4 escalas (`1024×1220`, `409×488`, `256×305`, `184×219`), incluyendo el emblema central bajo EC Nivel H.
- **Regresión E2E en navegador real (Playwright Chromium):**
  - `9/9` rutas internas con respuesta HTTP `200`.
  - `5` resoluciones verificadas (`1440×900`, `1366×768`, `768×1024`, `390×844`, `360×800`) sin desbordamiento horizontal.
  - Drawer móvil verificado en `/` y `/tarjeta/` (apertura, cierre y `Escape`).
  - Enriquecimiento UTM en WhatsApp (`[Ref: ...]`) y sanitización de payload XSS (`<script>alert(1)</script>`) verificados.
  - Eventos GA4 sin PII registrados en `dataLayer`: `card_view`, `qr_download_png`, `qr_download_svg`, `vcard_download`.
  - `0` errores JS de página y `0` errores de consola.

### 3.2 Compatibilidad Cloudflare Pages
- `_headers` validado: CSP permite `'self'` para los scripts/estilos propios y `https://www.googletagmanager.com` / `https://fonts.googleapis.com` / `https://fonts.gstatic.com`.
- Caché de `/assets/*` configurada (`Cache-Control: public, max-age=604800`), por lo que `tarjeta.css` usa query string de versión (`?v=20261227a`).
- Sin `_redirects` conflictivos; `/tarjeta/` se sirve como ruta estática limpia (`tarjeta/index.html`).

### 3.3 Procedimiento de Despliegue y Rollback
- **Despliegue (requiere aprobación explícita del Fundador):**
  1. `git add index.html llms.txt sitemap.xml tests/seo-conversion-check.test.mjs tarjeta/index.html assets/css/tarjeta.css assets/js/qr-generator.js assets/js/tarjeta.js docs/TARJETA_DIGITAL_Y_RUTA_MILAGRO.md`
  2. `git commit -m "feat(tarjeta): add smart digital business card, QR (PNG/SVG) and vCard 3.0"`
  3. `git push origin main` (despliegue automático en GitHub Pages / Cloudflare Pages).
- **Rollback inmediato:**
  - `git revert <commit_hash> && git push origin main` (revierte `/tarjeta/` y los enlaces sin afectar el historial previo ni el resto del portal).

---

## 4. Producto Comercial `/tarjetas-digitales/`, Integración n8n y Auditoría Integral (2026-12-27)

### 4.1 Conexión con n8n (`n8n.aliadosoft.com`)
- **Estado actual:** El formulario principal `#contacto` en `index.html` (`/?sector=tarjeta_digital#contacto`) ya está conectado a `https://n8n.aliadosoft.com/webhook/aliadosoft-web-lead` con consentimiento explícito Ley 1581 de 2012 e idempotencia (`X-Idempotency-Key`).
- **Decisión arquitectónica:** El simulador interactivo en `/tarjetas-digitales/` **no** dispara webhooks a n8n en cada cambio de campo o descarga de muestra para evitar ruido sin consentimiento y mantener costo `$0 COP`. Convierte por WhatsApp con briefing completo y por el formulario `#contacto?sector=tarjeta_digital` conectado a n8n.

### 4.2 Hardening y Mejoras Implementadas
- **Seguridad y vCard RFC 2426:** `escapeVCardText()` (limpia `\r`/`\n` y escapa `\`, `;`, `,`), `safeSlug()`, validación de URL `http`/`https` y límite `119 bytes UTF-8` para QR Versión 10 EC-H, y sanitización de colores/atributos `ariaLabel` en `AliadoQR.toSvg()`.
- **Simulador completo:** Personalización en vivo de nombre, eslogan, servicios, WhatsApp, correo, ciudad, enlace principal y color de marca; descargas en **PNG (`800×940 px`)**, **SVG** y **vCard (`.vcf`)**; botón **Compartir Simulador** (Web Share API + fallback clipboard); briefing automático por WhatsApp.
- **Accesibilidad WCAG 2.2 AA:** Contraste ≥ 4.5:1 en CTAs y texto dinámico del banner según luminancia del color elegido, `:focus-visible` completo, `scroll-padding-top: 86px`, mensajes de error por campo (`aria-invalid` + `role="alert"`).
- **Analítica sin PII:** Eventos `tarjetas_page_view`, `simulator_started`, `simulator_completed`, `qr_generated`, `qr_downloaded`, `vcard_downloaded`, `whatsapp_cta_clicked` y `growth_service_clicked`.
- **QA verificado:** `4/4` pruebas unitarias (`tests/seo-conversion-check.test.mjs`), `5/5` viewports sin desbordamiento en Playwright, pruebas negativas (XSS, CRLF, URL `javascript:`, >119 bytes, color claro `#fef08a`), y doble decodificación QR (`OpenCV` + `jsQR`).

