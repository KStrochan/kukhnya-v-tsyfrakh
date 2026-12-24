// Vercel Web Analytics: page views and our own events. Served from this domain, no cookies.
// Import this file with the same ?v= everywhere, or the browser runs it twice and counts clicks twice.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
if (!/^(localhost|127\.|\[)/.test(location.hostname)) {
  const s = document.createElement('script');
  s.async = true;
  s.src = '/_vercel/insights/script.js';
  document.head.append(s);
}

/** Funnel event for Vercel; the same name marks the session in Clarity, where it is free on any plan. */
export function funnel(name, data) {
  try { window.va('event', data ? { name, data } : { name }); } catch {}
  try { if (window.clarity) window.clarity('event', name); } catch {}
}

// Meta Pixel: shows which ads bring people who try and buy the app.
// The id is public; with an empty id nothing is loaded and track() does nothing.
export const PIXEL_ID = '4128624057443276';

if (PIXEL_ID && !window.fbq) {
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
}

/** Standard Meta event; never throws (ad blockers, no pixel). */
export function track(event, params) {
  try { if (PIXEL_ID && window.fbq) window.fbq('track', event, params); } catch {}
}

// A click on "try it" is not a lead yet: the app sends Lead/StartTrial when the person actually opens it,
// and CompleteRegistration when the account gets an email. Here it is only a custom event.
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href*="app.kuhnyavcifrah.shop/start"]');
  if (a) { try { if (PIXEL_ID && window.fbq) window.fbq('trackCustom', 'ClickTry'); } catch {} }
}, { capture: true });
