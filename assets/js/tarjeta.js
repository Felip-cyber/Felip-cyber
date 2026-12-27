/**
 * Aliado Soft — Smart Digital Card Controller (/tarjeta/)
 * Handles QR rendering (SVG + branded PNG export), vCard 3.0 generation,
 * native Web Share / WhatsApp share, clipboard copy, and non-PII GA4 tracking.
 */
(function initAliadoTarjeta() {
  'use strict';

  var CARD_URL = 'https://aliadosoft.com/tarjeta/';
  var BRAND_NAME = 'Aliado Soft';
  var WHATSAPP_NUMBER = '+573203619606';
  var EMAIL = 'contacto@aliadosoft.com';

  function track(eventName, params) {
    if (window.AliadoGrowthAttribution && typeof window.AliadoGrowthAttribution.trackEvent === 'function') {
      window.AliadoGrowthAttribution.trackEvent(eventName, params || {});
    }
  }

  function setFeedback(msg) {
    var el = document.getElementById('tj-feedback');
    if (!el) return;
    el.textContent = msg;
    window.clearTimeout(setFeedback._timer);
    setFeedback._timer = window.setTimeout(function () {
      el.textContent = '';
    }, 4500);
  }

  function renderQr() {
    var container = document.getElementById('tj-qr-container');
    if (!container || !window.AliadoQR) return;
    var svg = window.AliadoQR.toSvg(CARD_URL, {
      quietZone: 4,
      fg: '#0f172a',
      accent: '#ff5500',
      bg: '#ffffff',
      centerBadge: true
    });
    container.innerHTML = svg;
    return svg;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function downloadSvg(svgMarkup) {
    var blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, 'aliadosoft-tarjeta-qr.svg');
    track('qr_download_svg', { event_category: 'CONVERSION_SIGNAL', card_url: CARD_URL });
    setFeedback('Código QR en SVG descargado.');
  }

  function downloadPng() {
    if (!window.AliadoQR) return;
    var qr = window.AliadoQR.generateMatrix(CARD_URL);
    var canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1220;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top brand header bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, 168);
    ctx.fillStyle = '#ff5500';
    ctx.fillRect(0, 160, canvas.width, 8);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ALIADO SOFT', canvas.width / 2, 78);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Tecnología que impulsa negocios', canvas.width / 2, 126);

    // Draw QR matrix
    var quiet = 4;
    var qrArea = 760;
    var totalMods = qr.size + quiet * 2;
    var modSize = Math.floor(qrArea / totalMods);
    var actualQrSize = modSize * totalMods;
    var startX = Math.floor((canvas.width - actualQrSize) / 2);
    var startY = 230;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX, startY, actualQrSize, actualQrSize);

    var half = qr.size / 2;
    var badgeR = qr.size * 0.14;
    ctx.fillStyle = '#0f172a';
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (!qr.modules[r][c]) continue;
        if (Math.abs(r + 0.5 - half) < badgeR && Math.abs(c + 0.5 - half) < badgeR) continue;
        ctx.fillRect(startX + (c + quiet) * modSize, startY + (r + quiet) * modSize, modSize, modSize);
      }
    }

    // Center orange brand emblem
    var centerX = startX + actualQrSize / 2;
    var centerY = startY + actualQrSize / 2;
    var bw = qr.size * 0.24 * modSize;
    var bx = centerX - bw / 2;
    var by = centerY - bw / 2;
    var radius = bw * 0.22;

    ctx.fillStyle = '#ff5500';
    ctx.beginPath();
    ctx.moveTo(bx + radius, by);
    ctx.arcTo(bx + bw, by, bx + bw, by + bw, radius);
    ctx.arcTo(bx + bw, by + bw, bx, by + bw, radius);
    ctx.arcTo(bx, by + bw, bx, by, radius);
    ctx.arcTo(bx, by, bx + bw, by, radius);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, bw * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(centerX - bw * 0.24, centerY + bw * 0.18);
    ctx.lineTo(centerX, centerY - bw * 0.22);
    ctx.lineTo(centerX + bw * 0.24, centerY + bw * 0.18);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(centerX, centerY + bw * 0.08, bw * 0.07, 0, Math.PI * 2);
    ctx.fill();

    // Footer caption
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('aliadosoft.com/tarjeta', canvas.width / 2, startY + actualQrSize + 68);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('WhatsApp: +57 320 361 9606  •  contacto@aliadosoft.com', canvas.width / 2, startY + actualQrSize + 114);

    canvas.toBlob(function (blob) {
      if (!blob) return;
      downloadBlob(blob, 'aliadosoft-tarjeta-qr.png');
      track('qr_download_png', { event_category: 'CONVERSION_SIGNAL', card_url: CARD_URL });
      setFeedback('Código QR en PNG descargado (1024×1220 px).');
    }, 'image/png');
  }

  function downloadVCard() {
    var vcardLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Soft;Aliado;;;',
      'FN:Aliado Soft — Soluciones Tecnológicas',
      'ORG:' + BRAND_NAME,
      'TITLE:Software a Medida, Desarrollo Web, Automatización e IA',
      'TEL;TYPE=WORK,VOICE:' + WHATSAPP_NUMBER,
      'EMAIL;TYPE=WORK,INTERNET:' + EMAIL,
      'URL:' + CARD_URL,
      'URL;TYPE=WORK:https://aliadosoft.com/',
      'ADR;TYPE=WORK:;;;;;Colombia',
      'NOTE:Desarrollo de software a medida, desarrollo web, automatización empresarial, inteligencia artificial y sistemas POS.',
      'END:VCARD'
    ];
    var blob = new Blob([vcardLines.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    downloadBlob(blob, 'AliadoSoft-Contacto.vcf');
    track('vcard_download', { event_category: 'CONVERSION_SIGNAL' });
    setFeedback('Contacto vCard (.vcf) descargado para guardar en tu agenda.');
  }

  function copyCardUrl() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CARD_URL).then(function () {
        track('card_url_copy', { event_category: 'INTENT_CLICK' });
        setFeedback('Enlace copiado: ' + CARD_URL);
      }).catch(function () {
        setFeedback('Copia este enlace: ' + CARD_URL);
      });
    } else {
      setFeedback('Copia este enlace: ' + CARD_URL);
    }
  }

  function shareCard() {
    var shareText = 'Conoce Aliado Soft — Tecnología que impulsa negocios (Software a medida, Web, Automatización, IA y POS): ' + CARD_URL;
    if (navigator.share) {
      navigator.share({
        title: 'Aliado Soft | Tarjeta Digital Empresarial',
        text: 'Tecnología que impulsa negocios: software a medida, desarrollo web, automatización e IA.',
        url: CARD_URL
      }).then(function () {
        track('card_share', { event_category: 'INTENT_CLICK', share_method: 'native' });
      }).catch(function () {
        // User cancelled native share
      });
      return;
    }
    var waShare = 'https://wa.me/?text=' + encodeURIComponent(shareText);
    window.open(waShare, '_blank', 'noopener,noreferrer');
    track('card_share', { event_category: 'INTENT_CLICK', share_method: 'whatsapp_fallback' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var svgMarkup = renderQr();

    var btnPng = document.getElementById('btn-qr-png');
    var btnSvg = document.getElementById('btn-qr-svg');
    var btnVcard = document.getElementById('btn-download-vcard');
    var btnCopy = document.getElementById('btn-copy-url');
    var btnShare = document.getElementById('btn-share-card');

    if (btnPng) btnPng.addEventListener('click', downloadPng);
    if (btnSvg && svgMarkup) btnSvg.addEventListener('click', function () { downloadSvg(svgMarkup); });
    if (btnVcard) btnVcard.addEventListener('click', downloadVCard);
    if (btnCopy) btnCopy.addEventListener('click', copyCardUrl);
    if (btnShare) btnShare.addEventListener('click', shareCard);

    track('card_view', { event_category: 'ENGAGEMENT', card_url: CARD_URL });
  });
})();
