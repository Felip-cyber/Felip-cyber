(function initProyectosLazyVideos() {
  try {
    var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy-video]'));
    if (!videos.length) return;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    if (!('IntersectionObserver' in window)) {
      videos.forEach(function (v) {
        v.preload = 'metadata';
        var p = v.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (v.preload === 'none') v.preload = 'metadata';
          var p = v.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '240px 0px' });

    videos.forEach(function (v) {
      io.observe(v);
    });
  } catch (_err) {}
})();
