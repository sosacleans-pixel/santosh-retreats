/* Santosh v3: interactions. Static by design: no scroll-linked, reveal, parallax or auto-moving effects.
   Content is visible on load; the page scrolls natively. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* mobile menu */
  var tog = $('.nav-toggle'), list = $('#nav-links');
  if (tog && list) {
    tog.addEventListener('click', function () {
      var o = tog.getAttribute('aria-expanded') === 'true';
      tog.setAttribute('aria-expanded', String(!o)); list.classList.toggle('open', !o);
    });
    $$('a', list).forEach(function (a) {
      a.addEventListener('click', function () { tog.setAttribute('aria-expanded', 'false'); list.classList.remove('open'); });
    });
    /* close the open mobile menu with Escape or a tap outside it */
    var closeMenu = function (refocus) {
      if (tog.getAttribute('aria-expanded') !== 'true') return;
      tog.setAttribute('aria-expanded', 'false'); list.classList.remove('open');
      if (refocus) tog.focus();
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Esc') closeMenu(true); });
    document.addEventListener('click', function (e) {
      if (tog.getAttribute('aria-expanded') !== 'true') return;
      if (list.contains(e.target) || tog.contains(e.target)) return;
      closeMenu(false);
    });
  }

  /* nav: switch to the solid cream bar once the page leaves the top (legibility over the hero photo) */
  var nav = $('.nav');
  if (nav) {
    /* hysteresis: switch to the solid bar past 40 px, switch back only below 12 px, so it never flickers near the threshold */
    var isScrolled = false;
    var onScroll = function () {
      var y = window.scrollY;
      if (!isScrolled && y > 40) isScrolled = true;
      else if (isScrolled && y < 12) isScrolled = false;
      nav.classList.toggle('scrolled', isScrolled);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* keep anchor offsets matched to the live header height */
  var syncNavHeight = function () {
    if (!nav) return;
    document.documentElement.style.setProperty('--nav-h', nav.getBoundingClientRect().height + 'px');
  };
  if (nav) {
    syncNavHeight();
    window.addEventListener('resize', syncNavHeight);
    window.addEventListener('load', syncNavHeight);
    nav.addEventListener('transitionend', syncNavHeight);
    if (window.ResizeObserver) {
      var navRo = new ResizeObserver(syncNavHeight);
      navRo.observe(nav);
    }
    if (window.MutationObserver) {
      var navClassWatch = new MutationObserver(function () {
        syncNavHeight();
        var start = performance.now();
        var tick = function (now) {
          syncNavHeight();
          if (now - start < 560) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      navClassWatch.observe(nav, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* FAQ accordion */
  $$('.acc button').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true', p = document.getElementById(b.getAttribute('aria-controls'));
      b.setAttribute('aria-expanded', String(!open)); p.hidden = open;
    });
  });

  /* retreat filter chips */
  var chips = $$('.chip'), cards = $$('.dcard'), status = $('[data-filter-status]');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.dataset.filter, shown = 0;
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      cards.forEach(function (card) { var s = f === 'all' || card.dataset.cat === f; card.classList.toggle('is-out', !s); if (s) shown++; });
      if (status) status.textContent = shown + ' option' + (shown === 1 ? '' : 's') + ' shown';
      var tw = $('.track-wrap'); if (tw) tw.scrollLeft = 0;
    });
  });

  /* water-line texture: drawn once, static (no animation loop) */
  function flow(canvas) {
    var ctx = canvas.getContext('2d'), w, h, dpr = Math.min(window.devicePixelRatio || 1, 2), t = 20;
    var lines = window.innerWidth >= 760 ? 18 : 9, light = canvas.classList.contains('flow-light');
    function size() { w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < lines; i++) {
        var k = i / lines, y0 = h * (.15 + k * .8), amp = 18 + 40 * Math.sin(k * 3.1), a = light ? .22 : .16 + .12 * Math.sin(k * 6);
        ctx.beginPath();
        for (var x = 0; x <= w + 20; x += 18) {
          var y = y0 + Math.sin(x * .004 + t * .6 + i * .5) * amp + Math.sin(x * .011 - t * .9 + i) * amp * .35;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(242,232,220,' + Math.max(a, .05).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    size(); draw();
    window.addEventListener('resize', function () { size(); draw(); });
  }
  $$('[data-flow]').forEach(flow);
})();
/* v3.7: preselect retreat in the request form */
document.querySelectorAll('a[data-retreat]').forEach(function (a) {
  a.addEventListener('click', function () { var s = document.getElementById('rq-retreat'); if (s) s.value = a.getAttribute('data-retreat'); });
});
(function () {
  var sel = document.getElementById('rq-retreat');
  if (!sel) return;
  var wanted = '';
  try { wanted = new URLSearchParams(window.location.search).get('retreat') || ''; } catch (e) { wanted = ''; }
  if (!wanted) return;
  var match = Array.prototype.some.call(sel.options, function (o) { return o.value === wanted; });
  if (match) sel.value = wanted;
})();

/* Custom retreats: when "Plan a custom retreat" is clicked, hint the message box to ask for destination, group size and target month (placeholder only; payload unchanged) */
(function () {
  var CUSTOM = 'Custom / Private Retreat';
  var HINT = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0
    ? 'Destino preferido, tamaño aproximado del grupo y mes deseado.'
    : 'Preferred destination, rough group size, and target month.';
  var sel = document.getElementById('rq-retreat');
  var msg = document.getElementById('rq-msg');
  function sync() { if (!msg || !sel) return; if (sel.value === CUSTOM) msg.setAttribute('placeholder', HINT); else msg.removeAttribute('placeholder'); }
  document.querySelectorAll('a[data-custom-retreat]').forEach(function (a) { a.addEventListener('click', function () { if (sel) sel.value = CUSTOM; sync(); }); });
  document.querySelectorAll('a[data-retreat]:not([data-custom-retreat])').forEach(function (a) { a.addEventListener('click', sync); });
  if (sel) sel.addEventListener('change', sync);
})();
