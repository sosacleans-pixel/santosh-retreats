/* Pause the villa studio clip when the visitor prefers reduced motion.
   The poster image stays visible in that case. */
(function () {
  'use strict';
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var clips = Array.prototype.slice.call(document.querySelectorAll('.villa-clip video'));
  if (!clips.length) return;

  function sync() {
    var still = !!(reduce && reduce.matches);
    clips.forEach(function (video) {
      video.muted = true;
      if (still) {
        video.pause();
        video.removeAttribute('autoplay');
      } else {
        video.setAttribute('autoplay', '');
        var play = video.play();
        if (play && play.catch) play.catch(function () {});
      }
    });
  }

  sync();
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', sync);
})();
