/* Request info form: sends to the Supabase Edge Function santosh-site-contact,
   which emails Santosh Retreats through Resend (same pattern as coachsalimheyaime.com). */
(function () {
  'use strict';
  var form = document.getElementById('request-info');
  if (!form || !window.fetch) return;

  var t0 = Date.now();
  var btn = form.querySelector('button[type="submit"]');
  var btnText = btn ? btn.textContent : '';
  var status = document.getElementById('req-status');
  var sending = false;
  var es = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
  var FALLBACK = es
    ? 'Lo sentimos, tu solicitud no se envió. Inténtalo de nuevo o escribe a hello.santoshretreats@gmail.com.'
    : 'Sorry, your request did not go through. Please try again, or email hello.santoshretreats@gmail.com.';
  var RATE_LIMIT = es
    ? 'Espera unos minutos antes de enviar otra solicitud, o escribe a hello.santoshretreats@gmail.com.'
    : 'Please wait a few minutes before sending another request, or email hello.santoshretreats@gmail.com.';
  var SENDING = es ? 'Enviando...' : 'Sending...';
  var COOLDOWN_MS = 20000;
  var lastSent = 0;

  function show(msg) {
    if (!status) return;
    status.textContent = msg || '';
    status.hidden = !msg;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (Date.now() - lastSent < COOLDOWN_MS) { show(RATE_LIMIT); return; }
    show('');

    var fd = new FormData(form);
    var payload = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      retreat: String(fd.get('retreat') || '').trim(),
      message: String(fd.get('message') || '').trim(),
      _honey: String(fd.get('_honey') || ''),
      elapsed_ms: Date.now() - t0
    };

    sending = true;
    if (btn) { btn.disabled = true; btn.textContent = SENDING; }

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        return { status: r.status, ok: r.ok && j.ok === true, error: j.error || '' };
      });
    }).then(function (result) {
      if (result.ok) {
        lastSent = Date.now();
        var thanks = es ? '/es/thanks.html' : '/thanks.html';
        var retreat = payload.retreat;
        var sent = false;
        function go() {
          if (sent) return;
          sent = true;
          window.location.href = thanks;
        }
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            form_name: 'santosh_inquiry',
            retreat: retreat,
            lang: es ? 'es' : 'en',
            transport_type: 'beacon',
            event_callback: go
          });
          setTimeout(go, 400);
        } else {
          go();
        }
        return;
      }
      sending = false;
      if (btn) { btn.disabled = false; btn.textContent = btnText; }
      show(result.status === 429 ? (result.error || RATE_LIMIT) : FALLBACK);
    }).catch(function () {
      sending = false;
      if (btn) { btn.disabled = false; btn.textContent = btnText; }
      show(FALLBACK);
    });
  });
})();
