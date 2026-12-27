/**
 * Aliado Soft — Multi-Business Digital Card Interactive Previewer (/tarjetas-digitales/)
 * Zero external dependencies, XSS-safe (textContent only), RFC 2426 vCard escaping,
 * WCAG contrast-aware preview banner, live QR (SVG + PNG), Web Share API & non-PII GA4 funnel.
 */
(function initTarjetasDemoBuilder() {
  'use strict';

  var OFFICIAL_WA = '573203619606';
  var PRESETS = {
    restaurante: {
      name: 'Brasa & Origen',
      tagline: 'Parrilla artesanal, reservas y menú digital',
      sector: 'Restaurantes y Gastronomía',
      city: 'Bogotá, Colombia',
      email: 'reservas@brasaorigen.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/restaurante/',
      accent: '#c2410c',
      ctaText: 'Ver Menú y Reservar Mesa',
      services: 'Menú QR sin comisiones, Reservas por WhatsApp, Domicilios directos'
    },
    taller: {
      name: 'AutoPro Taller',
      tagline: 'Diagnóstico automotriz, citas y orden digital',
      sector: 'Talleres Automotrices',
      city: 'Madrid, Cundinamarca',
      email: 'citas@autoprotaller.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/taller-automotriz/',
      accent: '#1d4ed8',
      ctaText: 'Agendar Revisión',
      services: 'Agendamiento de citas, Checklist técnico 360°, Historial por placa'
    },
    veterinaria: {
      name: 'Huella Viva Clínica',
      tagline: 'Medicina veterinaria, vacunas y peluquería',
      sector: 'Clínicas Veterinarias',
      city: 'Medellín, Colombia',
      email: 'citas@huellaviva.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/veterinaria/',
      accent: '#15803d',
      ctaText: 'Pedir Cita Veterinaria',
      services: 'Control de vacunas, Urgencias WhatsApp 24/7, Tienda de mascotas'
    },
    odontologia: {
      name: 'Aura Dental Studio',
      tagline: 'Odontología estética, ortodoncia y diseño de sonrisa',
      sector: 'Odontología y Clínicas',
      city: 'Cali, Colombia',
      email: 'agenda@auradental.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/odontologia/',
      accent: '#0e7490',
      ctaText: 'Agendar Valoración',
      services: 'Valoración inicial, Recordatorios automáticos, Financiación directa'
    },
    ferreteria: {
      name: 'El Yunque Pro',
      tagline: 'Suministros industriales, cotizaciones y despachos B2B',
      sector: 'Ferreterías y Suministros',
      city: 'Barranquilla, Colombia',
      email: 'ventas@elyunquepro.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/ferreteria/',
      accent: '#b45309',
      ctaText: 'Solicitar Cotización B2B',
      services: 'Catálogo por SKU, Pedidos mayoristas, Despacho programado'
    },
    profesional: {
      name: 'Vértice Legal',
      tagline: 'Asesoría jurídica corporativa y contratación',
      sector: 'Firmas Profesionales',
      city: 'Bogotá, Colombia',
      email: 'contacto@verticelegal.example',
      whatsapp: OFFICIAL_WA,
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/firma-profesional/',
      accent: '#0f172a',
      ctaText: 'Agendar Consulta Legal',
      services: 'Derecho comercial, Contratos y cumplimiento, Asesoría virtual'
    }
  };

  function track(eventName, params, dedupKey) {
    if (window.AliadoGrowthAttribution && typeof window.AliadoGrowthAttribution.trackEvent === 'function') {
      window.AliadoGrowthAttribution.trackEvent(eventName, params || {}, dedupKey);
    }
  }

  function sanitizeDigits(str) {
    return String(str || '').replace(/[^\d]/g, '').slice(0, 15);
  }

  function sanitizeHex(str) {
    return /^#[0-9a-fA-F]{6}$/.test(str || '') ? str : '#c2410c';
  }

  function getContrastText(hex) {
    var clean = sanitizeHex(hex).slice(1);
    var r = parseInt(clean.slice(0, 2), 16) / 255;
    var g = parseInt(clean.slice(2, 4), 16) / 255;
    var b = parseInt(clean.slice(4, 6), 16) / 255;
    var toLin = function (c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    var lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
    return lum > 0.183 ? '#0f172a' : '#ffffff';
  }

  function utf8ByteLength(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
    return unescape(encodeURIComponent(str)).length;
  }

  function validateUrl(raw) {
    var val = String(raw || '').trim();
    if (!val) return { ok: false, url: 'https://aliadosoft.com/', reason: 'Ingresa una URL válida.' };
    if (/^(javascript|data|vbscript|file):/i.test(val)) {
      return { ok: false, url: 'https://aliadosoft.com/', reason: 'Protocolo no permitido.' };
    }
    if (!/^https?:\/\//i.test(val)) val = 'https://' + val;
    try {
      var u = new URL(val);
      if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname || u.hostname.indexOf('.') === -1) {
        return { ok: false, url: 'https://aliadosoft.com/', reason: 'Usa un dominio válido (ej: https://tunegocio.com).' };
      }
      var finalUrl = u.toString();
      if (utf8ByteLength(finalUrl) > 119) {
        return { ok: false, url: finalUrl, reason: 'Enlace demasiado largo para QR (máx. 119 bytes UTF-8).' };
      }
      return { ok: true, url: finalUrl, reason: '' };
    } catch (_err) {
      return { ok: false, url: 'https://aliadosoft.com/', reason: 'Formato de URL inválido.' };
    }
  }

  function escapeVCardText(val) {
    return String(val || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .trim();
  }

  function safeSlug(val) {
    var slug = String(val || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'aliadosoft-tarjeta';
  }

  function getEls() {
    return {
      inputName: document.getElementById('td-input-name'),
      inputSector: document.getElementById('td-input-sector'),
      inputRep: document.getElementById('td-input-rep'),
      inputRole: document.getElementById('td-input-role'),
      inputTagline: document.getElementById('td-input-tagline'),
      inputWa: document.getElementById('td-input-wa'),
      inputPhone: document.getElementById('td-input-phone'),
      inputEmail: document.getElementById('td-input-email'),
      inputCity: document.getElementById('td-input-city'),
      inputServices: document.getElementById('td-input-services'),
      inputUrl: document.getElementById('td-input-url'),
      inputSocial: document.getElementById('td-input-social'),
      inputAccent: document.getElementById('td-input-accent'),
      errName: document.getElementById('td-err-name'),
      errWa: document.getElementById('td-err-wa'),
      errEmail: document.getElementById('td-err-email'),
      errUrl: document.getElementById('td-err-url'),
      previewBanner: document.getElementById('td-preview-banner'),
      previewSector: document.getElementById('td-preview-sector'),
      previewName: document.getElementById('td-preview-name'),
      previewTagline: document.getElementById('td-preview-tagline'),
      previewMeta: document.getElementById('td-preview-meta'),
      previewServices: document.getElementById('td-preview-services'),
      previewWa: document.getElementById('td-preview-wa'),
      previewWeb: document.getElementById('td-preview-web'),
      previewQr: document.getElementById('td-preview-qr'),
      btnVcard: document.getElementById('td-btn-vcard'),
      btnQrPng: document.getElementById('td-btn-qr-png'),
      btnQrSvg: document.getElementById('td-btn-qr-svg'),
      btnShare: document.getElementById('td-btn-share'),
      btnCopyBrief: document.getElementById('td-btn-copy-brief'),
      btnQuoteWa: document.getElementById('td-btn-quote-wa'),
      feedback: document.getElementById('td-feedback')
    };
  }

  var lastBriefText = '';

  var activeSectorLabel = PRESETS.restaurante.sector;
  var activeSectorKey = 'restaurante';
  var hasUserInteracted = false;
  var lastQrUrl = '';

  function setFieldError(inputEl, errEl, msg) {
    if (inputEl) inputEl.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (errEl) errEl.textContent = msg || '';
  }

  function showFeedback(msg, isError) {
    var el = getEls().feedback;
    if (!el) return;
    el.classList.toggle('tj-feedback--error', Boolean(isError));
    el.textContent = msg;
  }

  function renderPreview(userTriggered) {
    var el = getEls();
    if (!el.previewName) return;

    var rawName = el.inputName ? el.inputName.value.trim() : '';
    var name = rawName || 'Tu Negocio';
    setFieldError(el.inputName, el.errName, rawName ? '' : 'Escribe el nombre de tu negocio.');

    var sectorVal = (el.inputSector && el.inputSector.value.trim()) || activeSectorLabel;
    activeSectorLabel = sectorVal;
    var repName = el.inputRep ? el.inputRep.value.trim() : '';
    var repRole = el.inputRole ? el.inputRole.value.trim() : '';
    var tagline = (el.inputTagline && el.inputTagline.value.trim()) || 'Presentación comercial digital';
    var city = (el.inputCity && el.inputCity.value.trim()) || 'Colombia';
    var altPhone = sanitizeDigits(el.inputPhone && el.inputPhone.value);
    var social = el.inputSocial ? el.inputSocial.value.trim() : '';

    var rawEmail = el.inputEmail ? el.inputEmail.value.trim() : '';
    var emailOk = !rawEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);
    setFieldError(el.inputEmail, el.errEmail, emailOk ? '' : 'Formato de correo inválido.');
    var email = emailOk ? rawEmail : '';

    var waDigits = sanitizeDigits(el.inputWa && el.inputWa.value);
    var waOk = waDigits.length >= 7;
    setFieldError(el.inputWa, el.errWa, waOk ? '' : 'Ingresa al menos 7 dígitos (ej: 573001234567).');
    var effectiveWa = waOk ? waDigits : OFFICIAL_WA;

    var urlCheck = validateUrl(el.inputUrl && el.inputUrl.value);
    setFieldError(el.inputUrl, el.errUrl, urlCheck.ok ? '' : urlCheck.reason);

    var accent = sanitizeHex(el.inputAccent && el.inputAccent.value);
    var bannerTextColor = getContrastText(accent);

    var servicesList = (el.inputServices && el.inputServices.value ? el.inputServices.value : '')
      .split(',')
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .slice(0, 6);
    if (!servicesList.length) servicesList = ['Atención por WhatsApp', 'Contacto vCard', 'Código QR'];

    el.previewName.textContent = name;
    el.previewTagline.textContent = tagline;
    if (el.previewSector) el.previewSector.textContent = sectorVal;

    if (el.previewBanner) {
      el.previewBanner.style.background = accent;
      el.previewBanner.style.color = bannerTextColor;
    }

    if (el.previewMeta) {
      el.previewMeta.textContent = '';
      if (repName) {
        var repSpan = document.createElement('span');
        repSpan.textContent = '👤 ' + repName + (repRole ? ' • ' + repRole : '');
        el.previewMeta.appendChild(repSpan);
      }
      var locSpan = document.createElement('span');
      locSpan.textContent = '📍 ' + city;
      el.previewMeta.appendChild(locSpan);
      if (email) {
        var mailSpan = document.createElement('span');
        mailSpan.textContent = '✉️ ' + email;
        el.previewMeta.appendChild(mailSpan);
      }
      if (social) {
        var socSpan = document.createElement('span');
        socSpan.textContent = '🔗 ' + social;
        el.previewMeta.appendChild(socSpan);
      }
    }

    if (el.previewServices) {
      el.previewServices.innerHTML = '';
      servicesList.forEach(function (srv) {
        var li = document.createElement('li');
        li.textContent = srv;
        el.previewServices.appendChild(li);
      });
    }

    if (el.previewWa) {
      el.previewWa.href = 'https://wa.me/' + effectiveWa + '?text=' + encodeURIComponent('Hola ' + name + ', vi su tarjeta digital.');
    }
    if (el.previewWeb) {
      el.previewWeb.href = urlCheck.url;
    }
    lastBriefText = [
      'Hola Aliado Soft, quiero solicitar una Tarjeta Digital + QR para mi negocio:',
      '- Negocio: ' + name,
      '- Rubro: ' + sectorVal,
      repName ? '- Contacto: ' + repName + (repRole ? ' (' + repRole + ')' : '') : '',
      '- Ciudad: ' + city,
      '- Eslogan: ' + tagline,
      '- Servicios: ' + servicesList.join(', '),
      '- WhatsApp: +' + effectiveWa,
      altPhone ? '- Teléfono: ' + altPhone : '',
      email ? '- Correo: ' + email : '',
      social ? '- Red social: ' + social : '',
      '- Enlace: ' + urlCheck.url,
      '- Color: ' + accent
    ].filter(Boolean).join('\n');

    if (el.btnQuoteWa) {
      el.btnQuoteWa.href = 'https://wa.me/' + OFFICIAL_WA + '?text=' + encodeURIComponent(lastBriefText);
    }

    if (el.previewQr && window.AliadoQR) {
      if (!urlCheck.ok && urlCheck.reason.indexOf('largo') !== -1) {
        el.previewQr.textContent = 'Enlace supera 119 bytes UTF-8 para QR';
      } else {
        try {
          el.previewQr.innerHTML = window.AliadoQR.toSvg(urlCheck.url, {
            quietZone: 3,
            fg: '#0f172a',
            accent: accent,
            bg: '#ffffff',
            centerBadge: false,
            ariaLabel: 'Código QR de ' + name
          });
          if (userTriggered && urlCheck.url !== lastQrUrl) {
            lastQrUrl = urlCheck.url;
            track('qr_generated', { sector: activeSectorKey });
          }
        } catch (_err) {
          el.previewQr.textContent = 'No se pudo generar el QR';
        }
      }
    }

    if (userTriggered && rawName && waOk && emailOk && urlCheck.ok) {
      track('simulator_completed', { sector: activeSectorKey }, 'sim_done:' + activeSectorKey);
    }
  }

  function applyPreset(key, userTriggered) {
    var preset = PRESETS[key];
    if (!preset) return;
    var el = getEls();
    activeSectorKey = key;
    activeSectorLabel = preset.sector;
    if (el.inputName) el.inputName.value = preset.name;
    if (el.inputSector) el.inputSector.value = preset.sector;
    if (el.inputTagline) el.inputTagline.value = preset.tagline;
    if (el.inputWa) el.inputWa.value = preset.whatsapp;
    if (el.inputEmail) el.inputEmail.value = preset.email;
    if (el.inputCity) el.inputCity.value = preset.city;
    if (el.inputServices) el.inputServices.value = preset.services;
    if (el.inputUrl) el.inputUrl.value = preset.url;
    if (el.inputAccent) el.inputAccent.value = preset.accent;
    if (el.previewSector) el.previewSector.textContent = preset.sector;
    if (el.previewWa) el.previewWa.textContent = preset.ctaText;

    document.querySelectorAll('[data-td-preset]').forEach(function (btn) {
      var isActive = btn.getAttribute('data-td-preset') === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    renderPreview(userTriggered);
    if (userTriggered) {
      track('demo_card_preset', { sector: key });
    }
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function downloadDemoVCard() {
    var el = getEls();
    var name = (el.inputName && el.inputName.value.trim()) || 'Tu Negocio';
    var repName = el.inputRep ? el.inputRep.value.trim() : '';
    var repRole = el.inputRole ? el.inputRole.value.trim() : '';
    var tagline = (el.inputTagline && el.inputTagline.value.trim()) || 'Servicios comerciales';
    var city = (el.inputCity && el.inputCity.value.trim()) || 'Colombia';
    var rawEmail = el.inputEmail ? el.inputEmail.value.trim() : '';
    var email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : '';
    var rawWaDigits = sanitizeDigits(el.inputWa && el.inputWa.value);
    var waDigits = rawWaDigits.length >= 7 ? rawWaDigits : OFFICIAL_WA;
    var altPhone = sanitizeDigits(el.inputPhone && el.inputPhone.value);
    var urlCheck = validateUrl(el.inputUrl && el.inputUrl.value);
    var services = (el.inputServices && el.inputServices.value.trim()) || '';

    var displayFn = repName ? repName + ' — ' + name : name;
    var titleLine = repRole ? repRole + ' | ' + tagline : tagline;

    var lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:' + escapeVCardText(repName || name) + ';;;;',
      'FN:' + escapeVCardText(displayFn),
      'ORG:' + escapeVCardText(name),
      'TITLE:' + escapeVCardText(titleLine),
      'TEL;TYPE=CELL,WHATSAPP:+' + waDigits
    ];
    if (altPhone) lines.push('TEL;TYPE=WORK,VOICE:' + altPhone);
    if (email) lines.push('EMAIL;TYPE=WORK,INTERNET:' + escapeVCardText(email));
    lines.push('ADR;TYPE=WORK:;;;' + escapeVCardText(city) + ';;;');
    lines.push('URL:' + urlCheck.url);
    if (services) lines.push('NOTE:' + escapeVCardText(services));
    lines.push('END:VCARD');

    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    downloadBlob(blob, safeSlug(name) + '-contacto.vcf');
    track('vcard_downloaded', { sector: activeSectorKey });
    showFeedback('Contacto vCard (.vcf) descargado.', false);
  }

  function downloadDemoQrSvg() {
    if (!window.AliadoQR) return;
    var el = getEls();
    var name = (el.inputName && el.inputName.value.trim()) || 'Tu Negocio';
    var urlCheck = validateUrl(el.inputUrl && el.inputUrl.value);
    if (!urlCheck.ok && urlCheck.reason.indexOf('largo') !== -1) {
      showFeedback(urlCheck.reason, true);
      return;
    }
    var accent = sanitizeHex(el.inputAccent && el.inputAccent.value);
    var svg = window.AliadoQR.toSvg(urlCheck.url, {
      quietZone: 4,
      fg: '#0f172a',
      accent: accent,
      bg: '#ffffff',
      centerBadge: false,
      ariaLabel: 'Código QR de ' + name
    });
    var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, safeSlug(name) + '-qr.svg');
    track('qr_downloaded', { format: 'svg', sector: activeSectorKey });
    showFeedback('QR vectorial en SVG descargado.', false);
  }

  function downloadDemoQrPng() {
    if (!window.AliadoQR) return;
    var el = getEls();
    var name = (el.inputName && el.inputName.value.trim()) || 'Tu Negocio';
    var urlCheck = validateUrl(el.inputUrl && el.inputUrl.value);
    if (!urlCheck.ok && urlCheck.reason.indexOf('largo') !== -1) {
      showFeedback(urlCheck.reason, true);
      return;
    }
    var accent = sanitizeHex(el.inputAccent && el.inputAccent.value);
    var bannerText = getContrastText(accent);

    var qr;
    try {
      qr = window.AliadoQR.generateMatrix(urlCheck.url);
    } catch (_err) {
      showFeedback('El enlace supera el límite de longitud para QR.', true);
      return;
    }

    var canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 940;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, canvas.width, 132);

    ctx.fillStyle = bannerText;
    ctx.font = 'bold 34px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.slice(0, 36), canvas.width / 2, 66, canvas.width - 64);

    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(activeSectorLabel.slice(0, 48), canvas.width / 2, 104, canvas.width - 64);

    var quiet = 4;
    var qrArea = 600;
    var totalMods = qr.size + quiet * 2;
    var modSize = Math.floor(qrArea / totalMods);
    var actualQr = modSize * totalMods;
    var startX = Math.floor((canvas.width - actualQr) / 2);
    var startY = 176;

    ctx.fillStyle = '#0f172a';
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (!qr.modules[r][c]) continue;
        ctx.fillRect(startX + (c + quiet) * modSize, startY + (r + quiet) * modSize, modSize, modSize);
      }
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Escanea para visitar', canvas.width / 2, startY + actualQr + 52);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Vista previa generada en aliadosoft.com/tarjetas-digitales', canvas.width / 2, startY + actualQr + 88);

    canvas.toBlob(function (blob) {
      if (!blob) {
        showFeedback('No se pudo exportar la imagen PNG en este navegador.', true);
        return;
      }
      downloadBlob(blob, safeSlug(name) + '-qr.png');
      track('qr_downloaded', { format: 'png', sector: activeSectorKey });
      showFeedback('QR de muestra en PNG descargado (800×940 px).', false);
    }, 'image/png');
  }

  function shareSimulator() {
    var shareUrl = 'https://aliadosoft.com/tarjetas-digitales/';
    var text = 'Prueba el simulador de Tarjeta Digital con Código QR y vCard de Aliado Soft:';
    if (navigator.share) {
      navigator.share({ title: 'Tarjetas Digitales | Aliado Soft', text: text, url: shareUrl })
        .then(function () { track('card_share', { method: 'native' }); })
        .catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(function () {
        track('card_share', { method: 'clipboard' });
        showFeedback('Enlace del simulador copiado al portapapeles.', false);
      }).catch(function () {
        showFeedback('Comparte este enlace: ' + shareUrl, false);
      });
    } else {
      showFeedback('Comparte este enlace: ' + shareUrl, false);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = getEls();

    document.querySelectorAll('[data-td-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!hasUserInteracted) {
          hasUserInteracted = true;
          track('simulator_started', { trigger: 'preset' }, 'sim_start');
        }
        applyPreset(btn.getAttribute('data-td-preset'), true);
      });
    });

    [
      el.inputName, el.inputSector, el.inputRep, el.inputRole,
      el.inputTagline, el.inputWa, el.inputPhone, el.inputEmail,
      el.inputCity, el.inputServices, el.inputUrl, el.inputSocial, el.inputAccent
    ].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        if (!hasUserInteracted) {
          hasUserInteracted = true;
          track('simulator_started', { trigger: 'input' }, 'sim_start');
        }
        renderPreview(true);
      });
    });

    if (el.btnVcard) el.btnVcard.addEventListener('click', downloadDemoVCard);
    if (el.btnQrPng) el.btnQrPng.addEventListener('click', downloadDemoQrPng);
    if (el.btnQrSvg) el.btnQrSvg.addEventListener('click', downloadDemoQrSvg);
    if (el.btnShare) el.btnShare.addEventListener('click', shareSimulator);
    if (el.btnCopyBrief) {
      el.btnCopyBrief.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastBriefText).then(function () {
            track('brief_copied', { sector: activeSectorKey });
            showFeedback('Resumen comercial copiado al portapapeles.', false);
          }).catch(function () {
            showFeedback('Usa el botón "Solicitar esta Tarjeta" para enviarlo por WhatsApp.', false);
          });
        } else {
          showFeedback('Usa el botón "Solicitar esta Tarjeta" para enviarlo por WhatsApp.', false);
        }
      });
    }

    document.querySelectorAll('[data-td-wa-cta]').forEach(function (cta) {
      cta.addEventListener('click', function () {
        track('whatsapp_cta_clicked', { cta_role: cta.getAttribute('data-td-wa-cta') || 'unknown' });
      });
    });

    document.querySelectorAll('[data-growth-service]').forEach(function (card) {
      card.addEventListener('click', function () {
        track('growth_service_clicked', { service_slug: card.getAttribute('data-growth-service') || 'unknown' });
      });
    });

    applyPreset('restaurante', false);
    lastQrUrl = PRESETS.restaurante.url;
    track('tarjetas_page_view', { page_path: '/tarjetas-digitales/' }, 'tpv');
  });

  if (typeof window !== 'undefined') {
    window.AliadoTarjetasUtils = {
      escapeVCardText: escapeVCardText,
      safeSlug: safeSlug,
      validateUrl: validateUrl,
      getContrastText: getContrastText
    };
  }
})();
