/**
 * Aliado Soft — Multi-Business Digital Card Interactive Previewer (/tarjetas-digitales/)
 * Zero external dependencies, XSS-safe (textContent only), live QR via AliadoQR.
 */
(function initTarjetasDemoBuilder() {
  'use strict';

  var PRESETS = {
    restaurante: {
      name: 'Brasa & Origen',
      tagline: 'Parrilla artesanal, reservas y menú digital',
      sector: 'Restaurantes y Gastronomía',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/restaurante/',
      accent: '#ea580c',
      ctaText: 'Ver Menú y Reservar Mesa',
      services: ['Menú QR sin comisiones', 'Reservas por WhatsApp', 'Domicilios directos']
    },
    taller: {
      name: 'AutoPro Taller',
      tagline: 'Diagnóstico automotriz, citas y orden digital',
      sector: 'Talleres Automotrices',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/taller-automotriz/',
      accent: '#2563eb',
      ctaText: 'Agendar Revisión',
      services: ['Agendamiento de citas', 'Checklist técnico 360°', 'Historial por placa']
    },
    veterinaria: {
      name: 'Huella Viva Clínica',
      tagline: 'Medicina veterinaria, vacunas y peluquería',
      sector: 'Clínicas Veterinarias',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/veterinaria/',
      accent: '#16a34a',
      ctaText: 'Pedir Cita Veterinaria',
      services: ['Control de vacunas', 'Urgencias WhatsApp 24/7', 'Tienda de mascotas']
    },
    odontologia: {
      name: 'Aura Dental Studio',
      tagline: 'Odontología estética, ortodoncia y diseño de sonrisa',
      sector: 'Odontología y Clínicas',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/odontologia/',
      accent: '#0891b2',
      ctaText: 'Agendar Valoración',
      services: ['Valoración inicial', 'Recordatorios automáticos', 'Financiación directa']
    },
    ferreteria: {
      name: 'El Yunque Pro',
      tagline: 'Suministros industriales, cotizaciones y despachos B2B',
      sector: 'Ferreterías y Suministros',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/ferreteria/',
      accent: '#d97706',
      ctaText: 'Solicitar Cotización B2B',
      services: ['Catálogo por SKU', 'Pedidos mayoristas', 'Despacho programado']
    },
    profesional: {
      name: 'Vértice Legal',
      tagline: 'Asesoría jurídica corporativa y contratación',
      sector: 'Firmas Profesionales',
      whatsapp: '573203619606',
      url: 'https://aliadosoft-commerce-factory.pages.dev/demos/firma-profesional/',
      accent: '#0f172a',
      ctaText: 'Agendar Consulta Legal',
      services: ['Derecho comercial', 'Contratos y cumplimiento', 'Asesoría virtual']
    }
  };

  function sanitizeDigits(str) {
    return String(str || '').replace(/[^\d]/g, '').slice(0, 15);
  }

  function sanitizeUrl(str) {
    var val = String(str || '').trim();
    if (!val) return 'https://aliadosoft.com/';
    if (!/^https?:\/\//i.test(val)) val = 'https://' + val;
    try {
      var u = new URL(val);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'https://aliadosoft.com/';
      return u.toString();
    } catch (_err) {
      return 'https://aliadosoft.com/';
    }
  }

  function sanitizeHex(str) {
    return /^#[0-9a-fA-F]{6}$/.test(str || '') ? str : '#ff5500';
  }

  function getEls() {
    return {
      inputName: document.getElementById('td-input-name'),
      inputTagline: document.getElementById('td-input-tagline'),
      inputWa: document.getElementById('td-input-wa'),
      inputUrl: document.getElementById('td-input-url'),
      inputAccent: document.getElementById('td-input-accent'),
      previewCard: document.getElementById('td-preview-card'),
      previewBanner: document.getElementById('td-preview-banner'),
      previewSector: document.getElementById('td-preview-sector'),
      previewName: document.getElementById('td-preview-name'),
      previewTagline: document.getElementById('td-preview-tagline'),
      previewServices: document.getElementById('td-preview-services'),
      previewWa: document.getElementById('td-preview-wa'),
      previewWeb: document.getElementById('td-preview-web'),
      previewQr: document.getElementById('td-preview-qr'),
      btnVcard: document.getElementById('td-btn-vcard'),
      btnQuoteWa: document.getElementById('td-btn-quote-wa')
    };
  }

  var activeServices = PRESETS.restaurante.services;

  function renderPreview() {
    var el = getEls();
    if (!el.previewName) return;

    var name = (el.inputName && el.inputName.value.trim()) || 'Tu Negocio';
    var tagline = (el.inputTagline && el.inputTagline.value.trim()) || 'Presentación comercial digital';
    var waDigits = sanitizeDigits(el.inputWa && el.inputWa.value) || '573203619606';
    var targetUrl = sanitizeUrl(el.inputUrl && el.inputUrl.value);
    var accent = sanitizeHex(el.inputAccent && el.inputAccent.value);

    el.previewName.textContent = name;
    el.previewTagline.textContent = tagline;
    if (el.previewBanner) el.previewBanner.style.background = accent;
    if (el.previewCard) el.previewCard.style.setProperty('--td-accent', accent);

    if (el.previewServices) {
      el.previewServices.innerHTML = '';
      activeServices.forEach(function (srv) {
        var li = document.createElement('li');
        li.textContent = srv;
        el.previewServices.appendChild(li);
      });
    }

    if (el.previewWa) {
      el.previewWa.href = 'https://wa.me/' + waDigits + '?text=' + encodeURIComponent('Hola ' + name + ', vi su tarjeta digital.');
    }
    if (el.previewWeb) {
      el.previewWeb.href = targetUrl;
    }
    if (el.btnQuoteWa) {
      el.btnQuoteWa.href =
        'https://wa.me/573203619606?text=' +
        encodeURIComponent('Hola Aliado Soft, quiero una Tarjeta Digital + QR para mi negocio "' + name + '".');
    }

    if (el.previewQr && window.AliadoQR) {
      try {
        el.previewQr.innerHTML = window.AliadoQR.toSvg(targetUrl, {
          quietZone: 3,
          fg: '#0f172a',
          accent: accent,
          bg: '#ffffff',
          centerBadge: false
        });
      } catch (_err) {
        el.previewQr.textContent = 'URL demasiado larga para QR';
      }
    }
  }

  function applyPreset(key) {
    var preset = PRESETS[key];
    if (!preset) return;
    var el = getEls();
    if (el.inputName) el.inputName.value = preset.name;
    if (el.inputTagline) el.inputTagline.value = preset.tagline;
    if (el.inputWa) el.inputWa.value = preset.whatsapp;
    if (el.inputUrl) el.inputUrl.value = preset.url;
    if (el.inputAccent) el.inputAccent.value = preset.accent;
    if (el.previewSector) el.previewSector.textContent = preset.sector;
    if (el.previewWa) el.previewWa.textContent = preset.ctaText;
    activeServices = preset.services;

    document.querySelectorAll('[data-td-preset]').forEach(function (btn) {
      var isActive = btn.getAttribute('data-td-preset') === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    renderPreview();
    if (window.AliadoGrowthAttribution) {
      window.AliadoGrowthAttribution.trackEvent('demo_card_preset', { sector: key });
    }
  }

  function downloadDemoVCard() {
    var el = getEls();
    var name = (el.inputName && el.inputName.value.trim()) || 'Tu Negocio';
    var tagline = (el.inputTagline && el.inputTagline.value.trim()) || 'Servicios comerciales';
    var waDigits = sanitizeDigits(el.inputWa && el.inputWa.value) || '573203619606';
    var targetUrl = sanitizeUrl(el.inputUrl && el.inputUrl.value);

    var lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:' + name,
      'ORG:' + name,
      'TITLE:' + tagline,
      'TEL;TYPE=WORK,VOICE:+' + waDigits,
      'URL:' + targetUrl,
      'END:VCARD'
    ];
    var blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-contacto.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = getEls();
    document.querySelectorAll('[data-td-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPreset(btn.getAttribute('data-td-preset'));
      });
    });

    [el.inputName, el.inputTagline, el.inputWa, el.inputUrl, el.inputAccent].forEach(function (input) {
      if (input) input.addEventListener('input', renderPreview);
    });

    if (el.btnVcard) el.btnVcard.addEventListener('click', downloadDemoVCard);

    applyPreset('restaurante');
  });
})();
