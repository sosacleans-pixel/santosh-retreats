/* Subtle photo shift for the homepage hero, retreat cards, and retreat page photos.
   Desktop follows the pointer. A phone follows device tilt when the browser already
   allows it, otherwise a gentle scroll shift. No camera. Honors reduced motion. */
(function () {
  'use strict';

  var photos = Array.prototype.slice.call(document.querySelectorAll('.hero-img, .dc-photo img, .retreat-hero-img img'));
  if (!photos.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var targetX = 0;
  var targetY = 0;
  var currentX = 0;
  var currentY = 0;
  var tiltX = 0;
  var tiltY = 0;
  var tiltBase = null;
  var tiltActive = false;
  var raf = 0;
  var running = false;

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function maxShift(img) {
    return img.classList.contains('hero-img') ? 12 : 8;
  }

  function setShift(img, x, y) {
    img.style.setProperty('--photo-shift-x', x.toFixed(2) + 'px');
    img.style.setProperty('--photo-shift-y', y.toFixed(2) + 'px');
  }

  function clearShift() {
    photos.forEach(function (img) {
      img.classList.remove('photo-shift');
      img.style.removeProperty('--photo-shift-x');
      img.style.removeProperty('--photo-shift-y');
    });
  }

  function enableShift() {
    photos.forEach(function (img) { img.classList.add('photo-shift'); });
  }

  function scrollShift(img) {
    var rect = img.getBoundingClientRect();
    var view = window.innerHeight || 1;
    var mid = rect.top + rect.height / 2;
    var progress = clamp((view / 2 - mid) / view, -1, 1);
    return { x: 0, y: progress * maxShift(img) * 0.7 };
  }

  function frame() {
    if (!running) return;
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    photos.forEach(function (img) {
      var max = maxShift(img);
      if (!desktopPointer.matches && !tiltActive) {
        var scrolled = scrollShift(img);
        setShift(img, scrolled.x, scrolled.y);
      } else {
        setShift(img, currentX * max, currentY * max);
      }
    });
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion.matches) return;
    running = true;
    enableShift();
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    currentX = 0;
    currentY = 0;
    targetX = 0;
    targetY = 0;
    clearShift();
  }

  function onPointer(e) {
    if (!desktopPointer.matches || reduceMotion.matches) return;
    var w = window.innerWidth || 1;
    var h = window.innerHeight || 1;
    targetX = clamp((e.clientX / w) * 2 - 1, -1, 1);
    targetY = clamp((e.clientY / h) * 2 - 1, -1, 1);
  }

  function onPointerLeave() {
    targetX = 0;
    targetY = 0;
  }

  function onTilt(e) {
    if (desktopPointer.matches || reduceMotion.matches) return;
    if (e.gamma == null || e.beta == null) return;
    if (!tiltBase) tiltBase = { gamma: e.gamma, beta: e.beta };
    tiltX = clamp((e.gamma - tiltBase.gamma) / 18, -1, 1);
    tiltY = clamp((e.beta - tiltBase.beta) / 18, -1, 1);
    targetX = tiltX;
    targetY = tiltY;
    tiltActive = true;
  }

  function bind() {
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('mouseleave', onPointerLeave);
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', onTilt, { passive: true });
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        var askTilt = function () {
          DeviceOrientationEvent.requestPermission().then(function (state) {
            if (state !== 'granted') tiltActive = false;
          }).catch(function () { tiltActive = false; });
        };
        window.addEventListener('touchend', askTilt, { once: true, passive: true });
      }
    }
  }

  function sync() {
    if (reduceMotion.matches) stop();
    else start();
  }

  bind();
  sync();
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', sync);
  else if (reduceMotion.addListener) reduceMotion.addListener(sync);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    } else if (running && !raf) {
      raf = window.requestAnimationFrame(frame);
    }
  });
})();
