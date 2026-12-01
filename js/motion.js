/* Motion layer for the home page and the rooms page.
   The booking page and the innkeeper view don't load this — a form
   you're halfway through should never slide around under you.

   Rules it follows:
   - One clock. Lenis is driven from gsap.ticker, never its own raf,
     or scroll and animation drift apart and everything judders.
   - Nothing is hidden until this file has run and found GSAP alive.
     If the CDN is down the page is just the plain site, fully readable.
   - prefers-reduced-motion means no smooth scroll, no reveals —
     the content simply sits there, which is what those users asked for. */

(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.85 });

  /* ---------- smooth scroll ---------- */

  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // the chat panel has its own scrollbar — keep Lenis out of it,
  // or the wheel gets stuck over the panel
  var chatMount = document.getElementById('chatmount');
  if (chatMount && 'MutationObserver' in window) {
    var stampChat = function () {
      chatMount.querySelectorAll('.chatpanel, .chatlog').forEach(function (el) {
        el.setAttribute('data-lenis-prevent', '');
      });
    };
    new MutationObserver(stampChat).observe(chatMount, { childList: true, subtree: true });
    stampChat();
  }

  /* ---------- hero ---------- */

  // Split the headline into lines and wrap each in a mask, so the lines
  // can rise up from behind it. Words stay identical, and the h1 keeps
  // its full text as an aria-label for screen readers.
  function splitToLines(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);

    var words = text.split(' ').map(function (word) {
      var s = document.createElement('span');
      s.className = 'w-word';
      s.textContent = word;
      return s;
    });
    el.innerHTML = '';
    words.forEach(function (s) {
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });

    // group the words into the lines they actually landed on
    var lines = [], line = [], top = null;
    words.forEach(function (s) {
      if (top === null || Math.abs(s.offsetTop - top) <= 2) {
        line.push(s.textContent);
      } else {
        lines.push(line);
        line = [s.textContent];
      }
      top = s.offsetTop;
    });
    if (line.length) lines.push(line);

    el.innerHTML = '';
    return lines.map(function (lineWords) {
      var mask = document.createElement('span');
      mask.className = 'w-mask';
      mask.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.className = 'w-inner';
      inner.textContent = lineWords.join(' ');
      mask.appendChild(inner);
      el.appendChild(mask);
      return inner;
    });
  }

  var heroH1 = document.querySelector('.intro h1') || document.querySelector('main h1');
  var heroPhoto = document.querySelector('figure.hero');
  // home page: the intro copy beside the headline. rooms page: the
  // two paragraphs under the page head.
  var heroRest = document.querySelectorAll(
    '.intro .text > p, .intro .side, main > .lede, main > p.muted');

  if (heroRest.length) {
    gsap.set(heroRest, { opacity: 0, y: 22 });
    gsap.to(heroRest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, delay: 0.35 });
  }

  if (heroPhoto) {
    var heroImg = heroPhoto.querySelector('img');
    gsap.fromTo(heroPhoto,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out', delay: 0.15 });
    if (heroImg) {
      gsap.fromTo(heroImg, { scale: 1.18 }, { scale: 1, duration: 1.2, ease: 'expo.out', delay: 0.15 });
    }
  }

  if (heroH1) {
    // hide it until the split is ready so it doesn't flash unsplit first;
    // fonts change line breaks, so split after they've loaded
    gsap.set(heroH1, { opacity: 0 });
    var splitDone = false;
    var runSplit = function () {
      if (splitDone) return;
      splitDone = true;
      var inners = splitToLines(heroH1);
      gsap.set(heroH1, { opacity: 1 });
      gsap.fromTo(inners,
        { yPercent: 115 },
        { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.04 });
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runSplit);
      setTimeout(runSplit, 900); // fonts.ready is reliable, but never gate the headline on it
    } else {
      runSplit();
    }
  }

  // the rooms page has no hero photo — its lead room photo (the Harbor
  // Room row) gets the same clip-and-settle treatment as it arrives
  var leadPic = document.querySelector('#rooms-list .roomrow .pic');
  if (leadPic) {
    var leadImg = leadPic.querySelector('img');
    gsap.set(leadPic, { willChange: 'clip-path' });
    if (leadImg) gsap.set(leadImg, { willChange: 'transform' });
    var leadTl = gsap.timeline({
      scrollTrigger: { trigger: leadPic, start: 'top 88%', once: true }
    });
    leadTl.fromTo(leadPic,
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: 1.15, ease: 'expo.out' }, 0);
    if (leadImg) {
      leadTl.fromTo(leadImg, { scale: 1.18 }, { scale: 1, duration: 1.15, ease: 'expo.out' }, 0);
    }
  }
})();
