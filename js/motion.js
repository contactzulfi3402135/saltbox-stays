/* Motion for the Saltbox Inn — the slowest of our five sites, on
   purpose. Motion speed is a price signal, and this house is in no
   hurry (DESIGN.md).

   What moves, and nothing else:
   - Photographs cross-fade once, slowly, as they arrive.
   - The bay photograph drifts a few pixels as you pass it — the
     one parallax on the site.
   - The diary's ruled line draws itself as dates are picked
     (that's css/motion.css, on the diary's own classes).

   No smooth scroll, no fade-up sections, nothing elastic. If the
   visitor prefers reduced motion, this file does nothing at all
   and the page simply sits there, complete. */

(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('motion-ok');

  /* ---------- photograph cross-fades ---------- */

  var faders = document.querySelectorAll('[data-fade]');
  if (faders.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      faders.forEach(function (el) { io.observe(el); });
    } else {
      faders.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- the bay drift ---------- */

  var bay = document.getElementById('bay-img');
  if (bay) {
    var ticking = false;
    function drift() {
      ticking = false;
      var r = bay.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      bay.style.transform = 'translateY(' + (p * -16).toFixed(1) + 'px)';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(drift); }
    }, { passive: true });
    drift();
  }
})();
