/* GA4 click events for santoshretreats.com.
   retreat_inquiry_click: clicks on links that lead to the Request info form (#request-info or #inquire),
     with retreat (the preselected retreat, or empty) and lang (en or es).
   whatsapp_click: clicks on WhatsApp links, with page_path and lang.
   outbound_click: clicks on links to Instagram, Facebook or coachsalimheyaime.com, with link_name and link_domain.
   email_click: clicks on mailto links, with link_location (footer, header, custom_retreats, request_form, page).
   No personal data is sent: no names, emails, form values or full URLs. generate_lead fires from the form script after a successful send. */
(function () {
  'use strict';
  if (typeof window.gtag !== 'function') return;
  var lang = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  var OUTBOUND = {
    'instagram.com': 'instagram',
    'facebook.com': 'facebook',
    'coachsalimheyaime.com': 'coach_salim'
  };
  function send(name, params) {
    params.transport_type = 'beacon';
    window.gtag('event', name, params);
  }
  function place(a) {
    if (a.closest('footer')) return 'footer';
    if (a.closest('header')) return 'header';
    if (a.closest('#custom-retreats')) return 'custom_retreats';
    if (a.closest('#inquire')) return 'request_form';
    if (a.closest('noscript')) return 'noscript';
    var m = a.closest('main');
    if (m && m.classList.contains('legal')) return 'page_body';
    return 'page';
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) {
      send('email_click', { link_location: place(a) });
      return;
    }
    if (/^whatsapp:/i.test(href)) {
      send('whatsapp_click', { page_path: location.pathname, lang: lang });
      return;
    }
    var u;
    try { u = new URL(href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    var host = u.hostname.replace(/^www\./, '');
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'whatsapp.com') {
      send('whatsapp_click', { page_path: location.pathname, lang: lang });
      return;
    }
    if (u.hostname === location.hostname) {
      if (u.hash === '#request-info' || u.hash === '#inquire') {
        send('retreat_inquiry_click', {
          retreat: a.getAttribute('data-retreat') || '',
          lang: lang
        });
      }
      return;
    }
    if (OUTBOUND[host]) send('outbound_click', { link_name: OUTBOUND[host], link_domain: host });
  }, true);
})();
