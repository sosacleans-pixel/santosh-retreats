/* Santosh: manual hero slideshow, two of each retreat in a row (Dominican Republic beach with a surfer, Salim Heyaime sunset,
   Zion Watchman, Bryce Inspiration Point, Dominican Republic palms, Dominican Republic kitesurf, Zion Virgin River,
   Bryce hoodoos on the Peek-A-Boo trail).
   Auto-advances every 7 seconds (no crossfade). Autoplay pauses on hover or focus,
   while the tab is hidden, and never runs with prefers-reduced-motion: reduce.
   Arrows, dots and the Left/Right keys restart the 7 second timer.
   Each next slide is preloaded about 2 seconds before it shows, so no blank slide appears. */
(function () {
  'use strict';
  var root = document.querySelector('.hero-window');
  if (!root) return;
  var base = root.querySelector('picture:not(.hero-alt)');
  var alts = Array.prototype.slice.call(root.querySelectorAll('.hero-alt'));
  if (!base || !alts.length) return;
  var slides = [base].concat(alts);
  var es = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
  var labels = es
    ? ['Playa Bonita, Las Terrenas', 'Playa al atardecer', 'The Watchman, Zion', 'Bryce Canyon desde Inspiration Point', 'Los Haitises, Samaná', 'Salto El Limón, Samaná', 'Río Virgin, Zion', 'Hoodoos de Bryce Canyon en el sendero Peek-A-Boo']
    : ['Playa Bonita, Las Terrenas', 'Sunset beach', 'The Watchman, Zion', 'Bryce Canyon from Inspiration Point', 'Los Haitises, Samaná', 'El Limón waterfall, Samaná', 'Virgin River, Zion', 'Bryce Canyon hoodoos on the Peek-A-Boo trail'];
  var credits = [
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:DOM_Las_Terrenas,_Playa_Bonita_0025.jpg" target="_blank" rel="noopener noreferrer">-wuppertaler</a> / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer license">CC BY 4.0</a>',
    'Photo: Salim Heyaime',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Watchman,_Zion_National_Park_-_Flickr_-_Joe_Parks.jpg" target="_blank" rel="noopener noreferrer">Joe Parks</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer license">CC BY 2.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bryce_Canyon_View_of_the_Hoodoos_from_Inspiration.jpg" target="_blank" rel="noopener noreferrer">Pierre Andr\u00e9 Leclercq</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 4.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Los_Haitises_Park.jpeg" target="_blank" rel="noopener noreferrer">Anton Bielousov</a> / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 3.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:DOM_Santa_B%C3%A1rbara_de_Saman%C3%A1,_El_Lim%C3%B3n,_Monumento_Natural_Salto_El_Lim%C3%B3n_0035.jpg" target="_blank" rel="noopener noreferrer">-wuppertaler</a> / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer license">CC BY 4.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:A_view_of_the_Virgin_River_from_Zion.jpg" target="_blank" rel="noopener noreferrer">Chad Woodward</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 4.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Hoodoos_in_Bryce_Canyon.jpg" target="_blank" rel="noopener noreferrer">Paxson Woelber</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 3.0</a>'
  ];
  if (es) credits.forEach(function (_, i) { credits[i] = credits[i].replace(/^Photo:/, 'Foto:'); });
  var credit = document.getElementById('hero-credit');
  var cur = 0;

  function fill(pic) {
    Array.prototype.forEach.call(pic.querySelectorAll('source[data-srcset]'), function (s) {
      s.srcset = s.getAttribute('data-srcset'); s.removeAttribute('data-srcset');
    });
    var img = pic.querySelector('img');
    if (img && img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
    if (img && img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  }

  var nav = document.createElement('div');
  nav.className = 'hero-slides';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', es ? 'Fotos del inicio' : 'Hero photos');
  var prev = document.createElement('button');
  prev.type = 'button'; prev.className = 'hs-arrow hs-prev'; prev.setAttribute('aria-label', es ? 'Foto anterior' : 'Previous photo'); prev.innerHTML = '<span aria-hidden="true">&#8249;</span>';
  var next = document.createElement('button');
  next.type = 'button'; next.className = 'hs-arrow hs-next'; next.setAttribute('aria-label', es ? 'Foto siguiente' : 'Next photo'); next.innerHTML = '<span aria-hidden="true">&#8250;</span>';
  var dots = document.createElement('div');
  dots.className = 'hs-dots';
  var dotEls = slides.map(function (_, i) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'hs-dot';
    d.setAttribute('aria-label', (es ? 'Foto ' : 'Photo ') + (i + 1) + (es ? ' de ' : ' of ') + slides.length + ': ' + labels[i]);
    d.addEventListener('click', function () { show(i); });
    dots.appendChild(d);
    return d;
  });
  nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
  root.parentNode.appendChild(nav);

  function show(i) {
    i = (i + slides.length) % slides.length;
    if (i > 0) fill(slides[i]);
    slides.forEach(function (p, k) {
      p.classList.toggle('is-on', k === i && k > 0);
      if (k > 0) p.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    dotEls.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (credit && credits[i]) credit.innerHTML = credits[i];
    cur = i;
  }
  var DELAY = 7000, PRELOAD = 2000;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var timer = null, preTimer = null, hovered = false, focused = false;
  var touch = false;
  var hero = root.closest('.hero') || root.parentNode;
  function canPlay() { return !(reduce && reduce.matches) && !document.hidden && !hovered && !focused; }
  function stop() { clearTimeout(timer); clearTimeout(preTimer); timer = preTimer = null; }
  function advance() {
    var n = (cur + 1) % slides.length, img = slides[n].querySelector('img');
    fill(slides[n]);
    if (img && !img.complete) {
      var go = function () { img.removeEventListener('load', go); img.removeEventListener('error', go); if (canPlay()) { show(n); start(); } };
      img.addEventListener('load', go); img.addEventListener('error', go);
      return;
    }
    show(n); start();
  }
  function start() {
    stop();
    if (!canPlay()) return;
    preTimer = setTimeout(function () { fill(slides[(cur + 1) % slides.length]); }, DELAY - PRELOAD);
    timer = setTimeout(advance, DELAY);
  }
  function user(i) { show(i); start(); }
  dotEls.forEach(function (d, k) { d.addEventListener('click', start); });
  prev.addEventListener('click', function () { user(cur - 1); });
  next.addEventListener('click', function () { user(cur + 1); });
  nav.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); user(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); user(cur + 1); }
  });
  [root, nav].forEach(function (el) {
    el.addEventListener('touchstart', function () { touch = true; hovered = false; }, { passive: true });
    el.addEventListener('mouseenter', function (e) { if (touch || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return; hovered = true; stop(); });
    el.addEventListener('mouseleave', function () { hovered = false; start(); });
  });
  hero.addEventListener('focusin', function (e) {
    var kb = true; try { kb = e.target.matches(':focus-visible'); } catch (x) {}
    if (kb) { focused = true; stop(); }
  });
  hero.addEventListener('focusout', function (e) { if (!hero.contains(e.relatedTarget)) { focused = false; start(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) stop(); else start(); });
  show(0);
  start();
})();
