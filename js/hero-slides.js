/* Santosh: manual hero slideshow, two of each retreat in a row (Cabarete surfer, Salim Heyaime sunset,
   Zion Watchman, Bryce Inspiration Point, Cabarete palms, Cabarete kitesurf, Zion Virgin River,
   Bryce hoodoos on the Peek-A-Boo trail).
   No autoplay, no crossfade, no motion: the photo changes only when a visitor
   presses an arrow, a dot, or the Left/Right keys while the controls have focus.
   Slides 2 and 3 load only when first requested, so first paint is unchanged. */
(function () {
  'use strict';
  var root = document.querySelector('.hero-window');
  if (!root) return;
  var base = root.querySelector('picture:not(.hero-alt)');
  var alts = Array.prototype.slice.call(root.querySelectorAll('.hero-alt'));
  if (!base || !alts.length) return;
  var slides = [base].concat(alts);
  var labels = ['Cabarete beach with a surfer', 'Sunset beach', 'The Watchman, Zion', 'Bryce Canyon from Inspiration Point', 'Cabarete palms', 'Cabarete kitesurf', 'Virgin River, Zion', 'Bryce Canyon hoodoos on the Peek-A-Boo trail'];
  var credits = [
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Cabarete,_Dominican_Republic_(8644953576).jpg" target="_blank" rel="noopener">Alex Proimos</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener license">CC BY 2.0</a>',
    'Photo: Salim Heyaime',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:The_Watchman,_Zion_National_Park_-_Flickr_-_Joe_Parks.jpg" target="_blank" rel="noopener">Joe Parks</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener license">CC BY 2.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Bryce_Canyon_View_of_the_Hoodoos_from_Inspiration.jpg" target="_blank" rel="noopener">Pierre Andr\u00e9 Leclercq</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a>',
    'Photo: <a href="https://www.pexels.com/photo/palm-trees-at-the-beach-12510121/" target="_blank" rel="noopener">Joshua Carter</a> / Pexels',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Cabarete.jpg" target="_blank" rel="noopener">Reimar Hoven</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener license">CC BY-SA 3.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:A_view_of_the_Virgin_River_from_Zion.jpg" target="_blank" rel="noopener">Chad Woodward</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a>',
    'Photo: <a href="https://commons.wikimedia.org/wiki/File:Hoodoos_in_Bryce_Canyon.jpg" target="_blank" rel="noopener">Paxson Woelber</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener license">CC BY-SA 3.0</a>'
  ];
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
  nav.setAttribute('aria-label', 'Hero photos');
  var prev = document.createElement('button');
  prev.type = 'button'; prev.className = 'hs-arrow hs-prev'; prev.setAttribute('aria-label', 'Previous photo'); prev.innerHTML = '<span aria-hidden="true">&#8249;</span>';
  var next = document.createElement('button');
  next.type = 'button'; next.className = 'hs-arrow hs-next'; next.setAttribute('aria-label', 'Next photo'); next.innerHTML = '<span aria-hidden="true">&#8250;</span>';
  var dots = document.createElement('div');
  dots.className = 'hs-dots';
  var dotEls = slides.map(function (_, i) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'hs-dot';
    d.setAttribute('aria-label', 'Photo ' + (i + 1) + ' of ' + slides.length + ': ' + labels[i]);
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
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  nav.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
  });
  show(0);
})();
