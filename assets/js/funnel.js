// Воронка: лічильник втрат і події для аналітики (Meta Pixel + Microsoft Clarity).

import { funnel } from './pixel.js?v=20261228a';

// Microsoft Clarity: записи сесій і карти кліків. Порожній id — нічого не вантажиться.
const CLARITY_ID = 'zt1vu2266w';
if (CLARITY_ID) {
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
}

/** Власна подія в Meta і мітка в Clarity; ніколи не кидає помилку. */
function ev(name, params) {
  try { if (window.fbq) window.fbq('trackCustom', name, params || {}); } catch {}
  try { if (window.clarity) window.clarity('event', name); } catch {}
}
function std(name, params) {
  try { if (window.fbq) window.fbq('track', name, params || {}); } catch {}
}

const variant = document.documentElement.dataset.variant || 'default';
try { if (CLARITY_ID) window.clarity('set', 'variant', variant); } catch {}

// ---------- які кнопки натискають ----------
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href*="app.kuhnyavcifrah.shop/start"], [data-to-try], [data-cta]');
  if (a) {
    const sec = a.closest('section, header, .m-buy');
    const place = (sec && (sec.id || sec.className.split(' ')[0])) || 'other';
    ev('CTAClick', { place, variant });
    const location = [['.m-buy', 'sticky'], ['.hero', 'hero'], ['#try', 'calculator'], ['#price', 'pricing'], ['footer', 'footer']]
      .find(([where]) => a.closest(where));
    if (location) funnel('landing_cta_click', { location: location[1] });
  }
}, { capture: true });

// ---------- скільки сторінки догортали ----------
const marks = [25, 50, 75, 90];
const seen = new Set();
addEventListener('scroll', () => {
  const doc = document.documentElement;
  const pct = ((scrollY + innerHeight) / doc.scrollHeight) * 100;
  for (const m of marks) if (pct >= m && !seen.has(m)) { seen.add(m); ev('Scroll' + m, { variant }); }
}, { passive: true });

// ---------- лічильник втрат (лише за рекламою про списання) ----------
const lossForm = document.getElementById('lossForm');
if (lossForm && !lossForm.hidden) {
  const out = (s) => lossForm.querySelector(s);
  const qs = [...lossForm.querySelectorAll('.q')], act = out('.loss-act');
  const fmt = (n) => Math.round(n).toLocaleString('uk-UA');
  const round = (n) => Math.round(n / 100) * 100;
  let sent = false, last = 0, frame = 0;
  // Сума набігає від попередньої, щоб було видно, як відповідь її змінює.
  const grow = (to) => {
    cancelAnimationFrame(frame);
    const el = out('[data-loss]'), from = last, t0 = performance.now();
    last = to;
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = `≈ ${fmt(to)}`; return; }
    const step = (now) => {
      const t = Math.min(1, Math.max(0, now - t0) / 300);
      el.textContent = `≈ ${fmt(t === 1 ? to : round(from + (to - from) * (1 - (1 - t) ** 3)))}`;
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  // Одне запитання за раз: наступне з'являється після відповіді.
  const step = () => qs.forEach((q, i) => { q.hidden = i > 0 && !qs[i - 1].querySelector('input:checked'); });
  step();

  lossForm.addEventListener('change', () => {
    step();
    const d = Object.fromEntries(new FormData(lossForm));
    if (!d.rev || !d.price || !d.waste) return;
    const month = +d.rev * 30, p = round(month * +d.price), w = round(month * +d.waste);
    grow(p + w);
    out('[data-split]').textContent = `Ціни в меню: ${fmt(p)} грн, списання: ${fmt(w)} грн.`;
    act.hidden = false;
    if (!sent) { sent = true; ev('LossCalc', { value: p + w, currency: 'UAH', variant }); }
  });
  lossForm.addEventListener('submit', (e) => e.preventDefault());
  out('[data-to-dish]').addEventListener('click', () => {
    lossForm.hidden = true;
    document.getElementById('dishForm').hidden = false;
    document.getElementById('tool').focus();
    document.getElementById('try').scrollIntoView();
  });
}
