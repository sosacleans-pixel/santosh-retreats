/* Retreat detail countdown: months, weeks, and days until the retreat start date.
   Dates come from the existing startDate on each retreat page. */
(function () {
  'use strict';

  var nodes = document.querySelectorAll('[data-retreat-countdown]');
  if (!nodes.length) return;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function ymdInZone(timeZone, date) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    return map.year + '-' + map.month + '-' + map.day;
  }

  function parseYmd(value) {
    var bits = String(value || '').split('-');
    if (bits.length !== 3) return null;
    var y = Number(bits[0]), m = Number(bits[1]), d = Number(bits[2]);
    if (!y || !m || !d) return null;
    return { y: y, m: m, d: d };
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function addMonths(ymd, months) {
    var total = (ymd.y * 12 + (ymd.m - 1)) + months;
    var y = Math.floor(total / 12);
    var m = (total % 12) + 1;
    var d = Math.min(ymd.d, daysInMonth(y, m));
    return { y: y, m: m, d: d };
  }

  function compareYmd(a, b) {
    if (a.y !== b.y) return a.y - b.y;
    if (a.m !== b.m) return a.m - b.m;
    return a.d - b.d;
  }

  function utcDay(ymd) {
    return Date.UTC(ymd.y, ymd.m - 1, ymd.d) / 86400000;
  }

  function unitWord(n, singular, plural) {
    return n === 1 ? singular : plural;
  }

  var es = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
  var unitWords = es
    ? { months: ['mes', 'meses'], weeks: ['semana', 'semanas'], days: ['día', 'días'] }
    : { months: ['month', 'months'], weeks: ['week', 'weeks'], days: ['day', 'days'] };

  function breakdown(today, start) {
    var months = (start.y - today.y) * 12 + (start.m - today.m);
    var cursor = addMonths(today, months);
    if (compareYmd(cursor, start) > 0) {
      months -= 1;
      cursor = addMonths(today, months);
    }
    var remaining = utcDay(start) - utcDay(cursor);
    var weeks = Math.floor(remaining / 7);
    var days = remaining % 7;
    return { months: months, weeks: weeks, days: days };
  }

  function sentence(parts) {
    if (es) {
      return 'Empieza en ' + parts.months + ' ' + unitWord(parts.months, unitWords.months[0], unitWords.months[1]) +
        ', ' + parts.weeks + ' ' + unitWord(parts.weeks, unitWords.weeks[0], unitWords.weeks[1]) +
        ' y ' + parts.days + ' ' + unitWord(parts.days, unitWords.days[0], unitWords.days[1]);
    }
    return 'Starts in ' + parts.months + ' ' + unitWord(parts.months, 'month', 'months') +
      ', ' + parts.weeks + ' ' + unitWord(parts.weeks, 'week', 'weeks') +
      ', and ' + parts.days + ' ' + unitWord(parts.days, 'day', 'days');
  }

  function render(el) {
    var start = parseYmd(el.getAttribute('data-start'));
    var end = parseYmd(el.getAttribute('data-end'));
    var timeZone = el.getAttribute('data-timezone') || 'UTC';
    var live = el.querySelector('[data-countdown-live]');
    var text = el.querySelector('[data-countdown-text]');
    if (!start || !live || !text) return;

    var today = parseYmd(ymdInZone(timeZone, new Date()));
    var label = el.querySelector('[data-countdown-label]');
    var units = el.querySelector('[data-countdown-units]');

    if (compareYmd(today, start) < 0) {
      var parts = breakdown(today, start);
      if (label) label.hidden = false;
      if (units) units.hidden = false;
      ['months', 'weeks', 'days'].forEach(function (key) {
        var num = el.querySelector('[data-unit="' + key + '"]');
        var word = el.querySelector('[data-label="' + key + '"]');
        if (num) num.textContent = String(parts[key]);
        if (word) word.textContent = unitWord(parts[key], unitWords[key][0], unitWords[key][1]);
      });
      text.textContent = sentence(parts);
      return;
    }

    if (label) label.hidden = true;
    if (units) units.hidden = true;
    if (end && compareYmd(today, end) > 0) {
      text.textContent = es ? 'Este retiro ya terminó' : 'This retreat has ended';
    } else if (compareYmd(today, start) === 0) {
      text.textContent = es ? 'Este retiro empieza hoy' : 'This retreat starts today';
    } else {
      text.textContent = es ? 'Este retiro está en curso' : 'This retreat is underway';
    }
  }

  function msUntilNextMidnight(timeZone) {
    var now = new Date();
    var today = ymdInZone(timeZone, now);
    var probe = now.getTime();
    for (var i = 0; i < 48; i++) {
      probe += 30 * 60 * 1000;
      if (ymdInZone(timeZone, new Date(probe)) !== today) {
        var lo = probe - 30 * 60 * 1000;
        var hi = probe;
        while (hi - lo > 1000) {
          var mid = Math.floor((lo + hi) / 2);
          if (ymdInZone(timeZone, new Date(mid)) === today) lo = mid;
          else hi = mid;
        }
        return Math.max(1000, hi - now.getTime() + 250);
      }
    }
    return 60 * 60 * 1000;
  }

  nodes.forEach(function (el) {
    render(el);
    var timeZone = el.getAttribute('data-timezone') || 'UTC';
    function schedule() {
      window.setTimeout(function () {
        render(el);
        schedule();
      }, msUntilNextMidnight(timeZone));
    }
    schedule();
  });
})();
