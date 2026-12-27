/**
 * Aliado Soft — Organic Growth Attribution & Conversion Tracking ($0 COP)
 * Captures UTM parameters, referrer & landing page (zero PII),
 * enriches WhatsApp CTAs with campaign tags, fires GA4 conversion events,
 * and provides lightweight anti-spam guards for lead forms.
 */
(function initAliadoGrowthAttribution() {
  'use strict';

  var SESSION_KEY = 'as_growth_session_v1';
  var FIRST_TOUCH_KEY = 'as_growth_first_touch_v1';
  var SENT_EVENTS_KEY = 'as_growth_sent_events_v1';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];
  var PAGE_LOAD_TS = Date.now();

  function generateNonPiiId(prefix) {
    return (prefix || 'as') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function cleanValue(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val
      .trim()
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted]')
      .replace(/\+?\d[\d\s\-()]{6,}\d/g, '[redacted]')
      .replace(/[^\w\-./:@ [\]]+/g, '')
      .slice(0, maxLen || 80);
  }

  function safeStorageGet(storage, key) {
    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Storage unavailable (private mode or blocked); degrade silently.
    }
  }

  function parseReferrerHost() {
    try {
      if (!document.referrer) return '';
      var u = new URL(document.referrer);
      if (u.hostname === window.location.hostname) return '';
      return cleanValue(u.hostname.toLowerCase(), 100);
    } catch (_err) {
      return '';
    }
  }

  function classifyChannel(utmSource, utmMedium, refHost) {
    var src = (utmSource || '').toLowerCase();
    var med = (utmMedium || '').toLowerCase();
    var ref = (refHost || '').toLowerCase();

    if (/cpc|ppc|paid|ads/.test(med)) return 'paid';
    if (/tiktok|instagram|ig|facebook|fb|linkedin|youtube|youtu\.be|whatsapp|wa|threads|x\.com|twitter/.test(src)) {
      return 'organic_social';
    }
    if (/email|newsletter/.test(med) || /email|mail/.test(src)) return 'email';
    if (/google|bing|duckduckgo|yahoo/.test(src) || /google\.|bing\.|duckduckgo\.|yahoo\./.test(ref)) {
      return 'organic_search';
    }
    if (/tiktok\.|instagram\.|facebook\.|linkedin\.|youtube\.|youtu\.be|t\.co/.test(ref)) {
      return 'organic_social';
    }
    if (src || ref) return 'referral';
    return 'direct';
  }

  function captureAttribution() {
    var params = new URLSearchParams(window.location.search || '');
    var incoming = {};
    var hasIncomingUtm = false;

    UTM_KEYS.forEach(function (k) {
      var v = cleanValue(params.get(k) || '', 80);
      if (v) {
        incoming[k] = v;
        hasIncomingUtm = true;
      }
    });

    var existingSession = safeStorageGet(window.sessionStorage, SESSION_KEY);
    var refHost = parseReferrerHost();
    var nowIso = new Date().toISOString();

    var current;
    if (hasIncomingUtm || !existingSession) {
      current = {
        attribution_id: (existingSession && existingSession.attribution_id) || generateNonPiiId('attr'),
        utm_source: incoming.utm_source || (existingSession && existingSession.utm_source) || '',
        utm_medium: incoming.utm_medium || (existingSession && existingSession.utm_medium) || '',
        utm_campaign: incoming.utm_campaign || (existingSession && existingSession.utm_campaign) || '',
        utm_content: incoming.utm_content || (existingSession && existingSession.utm_content) || '',
        utm_term: incoming.utm_term || (existingSession && existingSession.utm_term) || '',
        ref: incoming.ref || (existingSession && existingSession.ref) || '',
        landing_page: (existingSession && existingSession.landing_page) || (window.location.pathname || '/'),
        current_page: window.location.pathname || '/',
        referrer: refHost || (existingSession && existingSession.referrer) || '',
        captured_at: (existingSession && existingSession.captured_at) || nowIso
      };
      current.channel_group = classifyChannel(current.utm_source, current.utm_medium, current.referrer);
      safeStorageSet(window.sessionStorage, SESSION_KEY, current);
    } else {
      current = Object.assign({}, existingSession, {
        current_page: window.location.pathname || '/'
      });
    }

    var firstTouch = safeStorageGet(window.localStorage, FIRST_TOUCH_KEY);
    if (!firstTouch && (hasIncomingUtm || refHost)) {
      safeStorageSet(window.localStorage, FIRST_TOUCH_KEY, {
        utm_source: current.utm_source,
        utm_medium: current.utm_medium,
        utm_campaign: current.utm_campaign,
        utm_content: current.utm_content,
        landing_page: current.landing_page,
        referrer: current.referrer,
        channel_group: current.channel_group,
        first_seen_at: nowIso
      });
    }

    return current;
  }

  var attribution = captureAttribution();

  function buildShortTag(attr) {
    var a = attr || attribution;
    var parts = [a.utm_source, a.utm_campaign, a.utm_content].filter(Boolean);
    if (!parts.length && a.ref) parts.push(a.ref);
    if (!parts.length) return '';
    return '[Ref: ' + parts.join('/') + ']';
  }

  function trackEvent(eventName, extraParams, dedupKey) {
    if (typeof window.gtag !== 'function') return;
    try {
      var sentMap = safeStorageGet(window.sessionStorage, SENT_EVENTS_KEY) || {};
      if (dedupKey && sentMap[dedupKey]) return;
      var eventId = generateNonPiiId('evt');
      var payload = Object.assign(
        {
          event_id: eventId,
          attribution_id: attribution.attribution_id || '',
          page_path: window.location.pathname || '/',
          landing_page: attribution.landing_page || '/',
          channel_group: attribution.channel_group || 'direct',
          utm_source: attribution.utm_source || '(none)',
          utm_medium: attribution.utm_medium || '(none)',
          utm_campaign: attribution.utm_campaign || '(none)',
          utm_content: attribution.utm_content || '(none)',
          occurred_at: new Date().toISOString()
        },
        extraParams || {}
      );
      window.gtag('event', eventName, payload);
      if (dedupKey) {
        sentMap[dedupKey] = eventId;
        safeStorageSet(window.sessionStorage, SENT_EVENTS_KEY, sentMap);
      }
    } catch (_err) {
      // Never break UX if analytics fails.
    }
  }

  function enrichWhatsAppLink(anchor) {
    if (!anchor || !anchor.href || anchor.href.indexOf('wa.me/') === -1) return;
    var tag = buildShortTag(attribution);
    if (!tag) return;
    try {
      var url = new URL(anchor.href);
      var currentText = url.searchParams.get('text') || 'Hola Aliado Soft, quiero conocer sus soluciones.';
      if (currentText.indexOf('[Ref:') === -1) {
        url.searchParams.set('text', currentText + ' ' + tag);
        anchor.href = url.toString();
      }
    } catch (_err) {
      // Leave original href intact.
    }
  }

  function detectCtaLocation(el) {
    if (!el) return 'unknown';
    if (el.classList.contains('wa-floating-btn')) return 'floating_whatsapp';
    if (el.closest('header, nav')) return 'header_nav';
    if (el.closest('footer')) return 'footer';
    if (el.closest('#contacto')) return 'contact_section';
    if (el.closest('#td-preview-card')) return 'simulator_preview';
    if (el.closest('#simulador-tarjeta')) return 'simulator_section';
    if (el.closest('.tj-offer-banner')) return 'offer_banner';
    if (el.closest('#planes-automatizacion')) return 'pricing_plans';
    if (el.closest('#proyectos')) return 'portfolio_demos';
    if (el.closest('#automatizaciones-n8n')) return 'n8n_showcase';
    if (el.closest('#demos-industria')) return 'demos_industria';
    if (el.closest('#hero, .hero, .hero-header, .sp-hero, .tj-hero')) return 'hero';
    return 'body';
  }

  function bindTracking() {
    var path = window.location.pathname || '/';
    document.querySelectorAll('a[href*="wa.me/"]').forEach(enrichWhatsAppLink);

    // Idempotent page_view & service_view (once per path per session)
    trackEvent('page_view', { page_title: cleanValue(document.title || '', 80) }, 'pv:' + path);
    if (/^\/(software-|sistemas-pos|automatizacion-empresarial|inteligencia-artificial|desarrollo-web|cotizamudanzas|tarjetas-digitales|tarjeta)/.test(path)) {
      trackEvent('service_view', { service_slug: cleanValue(path.replace(/^\/|\/$/g, ''), 60) }, 'sv:' + path);
    }

    // Track product_demo_view when any demo video starts playing
    document.querySelectorAll('video').forEach(function (vid) {
      vid.addEventListener('play', function () {
        var src = cleanValue(vid.getAttribute('src') || 'demo_video', 80);
        trackEvent('product_demo_view', { demo_asset: src }, 'demo:' + path + ':' + src);
      }, { once: true });
    });

    // Track lead_form_start cleanly (zero PII). lead_form_submit fires ONLY via trackLead() after HTTP 2xx.
    document.querySelectorAll('form').forEach(function (formEl) {
      if (formEl.id === 'td-builder-form') return;
      var formId = cleanValue(formEl.id || 'lead_form', 40);
      formEl.addEventListener('focusin', function () {
        trackEvent('lead_form_start', { form_id: formId }, 'fstart:' + path + ':' + formId);
      }, { once: true });
    });

    document.addEventListener(
      'click',
      function (ev) {
        var target = ev.target && ev.target.closest ? ev.target.closest('a, button') : null;
        if (!target) return;

        var href = target.getAttribute('href') || '';
        var loc = detectCtaLocation(target);
        var label = cleanValue((target.textContent || target.getAttribute('aria-label') || '').replace(/\s+/g, ' '), 60);

        if (href.indexOf('wa.me/') !== -1) {
          enrichWhatsAppLink(target);
          trackEvent(
            'whatsapp_click',
            { event_category: 'INTENT_CLICK', cta_location: loc, cta_label: label },
            'wa:' + path + ':' + loc
          );
          return;
        }

        var demoSector = target.getAttribute('data-demo-request');
        if (demoSector || /demostraci|probar 15/i.test(label)) {
          trackEvent(
            'demo_request',
            { event_category: 'CONVERSION_SIGNAL', cta_location: loc, sector: cleanValue(demoSector || path, 60), cta_label: label },
            'demo_req:' + path + ':' + cleanValue(demoSector || loc, 40)
          );
        }

        var videoAsset = target.getAttribute('data-video');
        if (videoAsset) {
          trackEvent(
            'n8n_reel_open',
            { event_category: 'INTENT_CLICK', cta_location: loc, demo_asset: cleanValue(videoAsset, 80), cta_label: label },
            'reel:' + cleanValue(videoAsset, 60)
          );
        }

        var tabFilter = target.getAttribute('data-filter');
        if (tabFilter) {
          trackEvent('n8n_tab_select', { cta_location: loc, filter_tab: cleanValue(tabFilter, 30) });
        }

        if (
          target.classList.contains('btn-primary') ||
          target.classList.contains('btn-cta') ||
          target.classList.contains('btn-whatsapp-hero') ||
          target.classList.contains('sp-btn-primary') ||
          target.classList.contains('btn-darx-primary') ||
          target.classList.contains('auto-cta-primary') ||
          href === '#contacto' ||
          href === '#planes-automatizacion'
        ) {
          trackEvent('click_cta', { cta_location: loc, cta_label: label, destination: cleanValue(href, 80) });
        }
      },
      { passive: true }
    );
  }

  function isLikelyBot(formEl) {
    if (!formEl) return false;
    var hp = formEl.querySelector('input[name="website_url"]');
    if (hp && hp.value && hp.value.trim().length > 0) {
      return true;
    }
    var elapsedMs = Date.now() - PAGE_LOAD_TS;
    if (elapsedMs < 1500) {
      return true;
    }
    return false;
  }

  window.AliadoGrowthAttribution = {
    getAttribution: function () {
      var firstTouch = safeStorageGet(window.localStorage, FIRST_TOUCH_KEY);
      return Object.assign({}, attribution, {
        current_page: window.location.pathname || '/',
        first_touch: firstTouch || null
      });
    },
    getTag: function () {
      return buildShortTag(attribution);
    },
    trackEvent: trackEvent,
    trackLead: function (channel, serviceType, dedupKey) {
      trackEvent(
        'lead_form_submit',
        {
          event_category: 'CONVERSION_SIGNAL',
          lead_channel: cleanValue(channel || 'web', 30),
          service_type: cleanValue(serviceType || 'general', 60)
        },
        dedupKey ? 'lead:' + cleanValue(String(dedupKey), 90) : 'lead:' + (window.location.pathname || '/')
      );
    },
    trackQualifiedLead: function (sector) {
      trackEvent('lead_qualified', { sector: cleanValue(sector || 'general', 60) });
    },
    isLikelyBot: isLikelyBot
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindTracking);
  } else {
    bindTracking();
  }
})();
