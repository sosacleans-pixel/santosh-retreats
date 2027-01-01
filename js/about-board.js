/* Santosh: about-section photo board. One full photo at a time, no tiles or strips.
   Photos change with a smooth crossfade (about 1.2s) while each photo drifts in a
   slow, subtle zoom (1.00 to 1.06, slight pan). Only the two 2027 retreats:
   the Dominican Republic coast, then Zion and Bryce. The credit line always matches the photo that is visible.
   Pauses when off-screen or when the tab is hidden. prefers-reduced-motion gets a
   plain fade with no zoom. Mobile loads smaller images. */
(function () {
  'use strict';

  var art = document.querySelector('#about .split-art');
  if (!art) return;

  var CYCLE = 5600;
  var FADE = 1200;

  var es = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
  var slides = [
    {
      key: 'dr',
      wide: '/img/las-ballenas-1600.webp',
      narrow: '/img/las-ballenas-900.webp',
      fallback: '/img/las-ballenas-1600.jpg',
      position: '62% 55%',
      alt: es
        ? 'Palmeras se inclinan sobre la arena y el agua azul en Playa Las Ballenas, Las Terrenas, Samaná.'
        : 'Palm trees lean over the sand and blue water at Playa Las Ballenas in Las Terrenas, Samaná.',
      place: 'Playa Las Ballenas',
      credit: (es ? 'Foto: ' : 'Photo: ') + '<a href="https://commons.wikimedia.org/wiki/File:DOM_Las_Terrenas,_Playa_Las_Ballenas_0059.jpg" target="_blank" rel="noopener noreferrer">-wuppertaler</a> / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer license">CC BY 4.0</a>'
    },
    {
      key: 'zion',
      wide: '/img/zion-watchman-1600.webp',
      narrow: '/img/zion-watchman-800.webp',
      fallback: '/img/zion-watchman-1600.jpg',
      position: '50% 45%',
      alt: es
        ? 'The Watchman se eleva sobre el río Virgin al atardecer en el Parque Nacional Zion, Utah.'
        : 'The Watchman rises over the Virgin River at sunset in Zion National Park, Utah.',
      place: 'Zion, Utah',
      credit: (es ? 'Foto: ' : 'Photo: ') + '<a href="https://commons.wikimedia.org/wiki/File:The_Watchman,_Zion_National_Park_-_Flickr_-_Joe_Parks.jpg" target="_blank" rel="noopener noreferrer">Joe Parks</a>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer license">CC BY 2.0</a> ' + (es ? '(recortada)' : '(cropped)')
    },
    {
      key: 'bryce',
      wide: '/img/hero-utah-bryce-inspiration-1400.webp',
      narrow: '/img/hero-utah-bryce-inspiration-800.webp',
      fallback: '/img/hero-utah-bryce-inspiration-1400.jpg',
      position: '50% 45%',
      alt: es
        ? 'Hoodoos naranjas llenan el anfiteatro bajo Inspiration Point en el Parque Nacional Bryce Canyon, Utah.'
        : 'Orange hoodoos fill the amphitheater below Inspiration Point at Bryce Canyon National Park, Utah.',
      place: 'Bryce, Utah',
      credit: (es ? 'Foto: ' : 'Photo: ') + '<a href="https://commons.wikimedia.org/wiki/File:Bryce_Canyon_View_of_the_Hoodoos_from_Inspiration.jpg" target="_blank" rel="noopener noreferrer">Pierre Andr\u00e9 Leclercq</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 4.0</a>'
    }
  ];

  var creditEl = art.querySelector('.sa-credit');
  var placeEl = art.querySelector('.sa-place');
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrowMq = window.matchMedia('(max-width: 700px)');
  var idx = 0;
  var visible = true;
  var busy = false;
  var timer = 0;
  var board = null;
  var layers = [];
  var front = 0;
  var swapTimer = 0;
  var doneTimer = 0;

  function srcOf(slide) {
    return narrowMq.matches ? slide.narrow : slide.wide;
  }

  function preload(slide, cb) {
    var im = new Image();
    if (cb) {
      im.onload = cb;
      im.onerror = cb;
    }
    im.src = srcOf(slide);
    return im;
  }

  function nextIndex() {
    return (idx + 1) % slides.length;
  }

  function applyPic(el, slide) {
    el.style.backgroundImage = 'url("' + srcOf(slide) + '")';
    el.style.backgroundPosition = slide.position || '50% 50%';
  }

  function panFor(i) {
    var dirs = [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6], [0, -1], [0, 1]];
    var d = dirs[i % dirs.length];
    return { x: d[0] * 1.2, y: d[1] * 0.9 };
  }

  function startZoom(layer, i) {
    var p = panFor(i);
    layer.style.setProperty('--bb-x', p.x + '%');
    layer.style.setProperty('--bb-y', p.y + '%');
    layer.classList.remove('is-zoom');
    void layer.offsetWidth;
    if (!reduceMq.matches) layer.classList.add('is-zoom');
  }

  function setCredit(slide) {
    if (creditEl) creditEl.innerHTML = slide.credit;
    if (placeEl) placeEl.textContent = slide.place || '';
    if (board) board.setAttribute('aria-label', slide.alt);
  }

  function build() {
    var fallback = art.querySelector('.bb-fallback, .sa-kb');
    if (fallback) fallback.setAttribute('hidden', '');
    if (board && board.parentNode) board.parentNode.removeChild(board);
    board = document.createElement('div');
    board.className = 'bb' + (reduceMq.matches ? ' bb-reduced' : '');
    board.setAttribute('role', 'img');
    layers = [];
    for (var k = 0; k < 2; k++) {
      var layer = document.createElement('div');
      layer.className = 'bb-layer';
      board.appendChild(layer);
      layers.push(layer);
    }
    art.insertBefore(board, art.firstChild);
    front = 0;
    applyPic(layers[0], slides[idx]);
    layers[0].classList.add('is-on');
    startZoom(layers[0], idx);
    applyPic(layers[1], slides[nextIndex()]);
    setCredit(slides[idx]);
  }

  function advance() {
    if (busy) return;
    busy = true;
    var nxt = nextIndex();
    var back = 1 - front;
    preload(slides[nxt], function () {
      applyPic(layers[back], slides[nxt]);
      startZoom(layers[back], nxt);
      layers[back].classList.add('is-on');
      layers[front].classList.remove('is-on');
      if (creditEl) creditEl.classList.add('is-out');
      if (placeEl) placeEl.classList.add('is-out');
      window.clearTimeout(swapTimer);
      swapTimer = window.setTimeout(function () {
        setCredit(slides[nxt]);
        if (creditEl) creditEl.classList.remove('is-out');
        if (placeEl) placeEl.classList.remove('is-out');
      }, Math.round(FADE * 0.5));
      window.clearTimeout(doneTimer);
      doneTimer = window.setTimeout(function () {
        var old = front;
        front = back;
        idx = nxt;
        layers[old].classList.remove('is-zoom');
        applyPic(layers[old], slides[nextIndex()]);
        busy = false;
        preload(slides[nextIndex()]);
      }, FADE + 40);
    });
  }

  function tick() {
    if (!visible || document.hidden || busy) return;
    advance();
  }

  function arm() {
    window.clearInterval(timer);
    if (!visible || document.hidden) return;
    timer = window.setInterval(tick, CYCLE);
  }

  function disarm() {
    window.clearInterval(timer);
    timer = 0;
  }

  build();
  preload(slides[1]);

  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries.some(function (e) { return e.isIntersecting; });
      if (visible) arm();
      else disarm();
    }, { threshold: 0.15 });
    io.observe(art);
  } else {
    visible = true;
    arm();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) disarm();
    else if (visible) arm();
  });

  function rebuild() {
    var keep = idx;
    disarm();
    window.clearTimeout(swapTimer);
    window.clearTimeout(doneTimer);
    busy = false;
    idx = keep;
    build();
    if (visible && !document.hidden) arm();
  }

  function repaint() {
    layers.forEach(function (l, k) {
      applyPic(l, slides[k === front ? idx : nextIndex()]);
    });
  }

  if (typeof reduceMq.addEventListener === 'function') {
    reduceMq.addEventListener('change', rebuild);
    narrowMq.addEventListener('change', repaint);
  } else if (reduceMq.addListener) {
    reduceMq.addListener(rebuild);
    narrowMq.addListener(repaint);
  }

  // Used only for preview screenshots; not referenced by the page.
  window.__santoshBoard = {
    advance: advance,
    show: function (i) {
      idx = ((i % slides.length) + slides.length) % slides.length;
      busy = false;
      build();
    },
    getIndex: function () { return idx; },
    slides: slides
  };
})();
