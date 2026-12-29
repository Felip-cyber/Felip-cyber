(function initConsentGatedAnalytics() {
  var GA_ID = 'G-9Z00YXQ9EJ';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };
  window.__aliadoGaLoaded = window.__aliadoGaLoaded || false;
  window.__aliadoLoadAnalytics = window.__aliadoLoadAnalytics || function loadAnalytics() {
    if (window.__aliadoGaLoaded) return;
    window.__aliadoGaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  };
  try {
    var savedCookiePref = localStorage.getItem('aliadosoft_cookie_consent_v1');
    if (savedCookiePref) {
      document.documentElement.classList.add('cookie-consent-saved');
    }
    if (savedCookiePref === 'all') {
      window.__aliadoLoadAnalytics();
    }
  } catch (_e) {}
})();
