/* GA4 click events for santoshretreats.com (AI-DLC Bolt 1, U3).
   inquiry_cta_click: clicks on links that lead to the Request info form (#request-info or #inquire),
     with cta_name (the link text) and retreat (only when the link preselects one).
   outbound_click: clicks on links to Instagram, Facebook or coachsalimheyaime.com, with link_name and link_domain.
   email_click: clicks on mailto links, with link_location (footer, header, custom_retreats, request_form, page).
   No personal data is sent: no names, emails, form values or full URLs. generate_lead stays on thanks.html. */
(function () {
  'use strict';
  if (typeof window.gtag !== 'function') return;
  var OUTBOUND = {
    'instagram.com': 'instagram',
    'facebook.com': 'facebook',
    'coachsalimheyaime.com': 'coach_salim'
  };
  function send(name, params) {
    params.transport_type = 'beacon';
    window.gtag('event', name, params);
  }
  function label(a) {
    var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) t = a.getAttribute('aria-label') || '';
    return t.slice(0, 60);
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
    var u;
    try { u = new URL(href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    if (u.hostname === location.hostname) {
      if (u.hash === '#request-info' || u.hash === '#inquire') {
        var p = { cta_name: label(a) };
        var retreat = a.getAttribute('data-retreat');
        if (retreat) p.retreat = retreat;
        send('inquiry_cta_click', p);
      }
      return;
    }
    var host = u.hostname.replace(/^www\./, '');
    if (OUTBOUND[host]) send('outbound_click', { link_name: OUTBOUND[host], link_domain: host });
  }, true);
})();
