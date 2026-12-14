// Воронка: лічильник втрат, заявка «внесемо за вас» і події для аналітики (Meta Pixel + Microsoft Clarity).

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
  const a = e.target.closest && e.target.closest('a[href*="app.kuhnyavcifrah.shop/"]');
  if (a) {
    const sec = a.closest('section, header, .m-buy');
    const place = (sec && (sec.id || sec.className.split(' ')[0])) || 'other';
    ev('CTAClick', { place, variant });
  }
  if (e.target.closest && e.target.closest('[data-ig]')) { std('Contact', { method: 'instagram' }); ev('InstagramClick', { variant }); }
}, { capture: true });

// ---------- скільки сторінки догортали ----------
const marks = [25, 50, 75, 90];
const seen = new Set();
addEventListener('scroll', () => {
  const doc = document.documentElement;
  const pct = ((scrollY + innerHeight) / doc.scrollHeight) * 100;
  for (const m of marks) if (pct >= m && !seen.has(m)) { seen.add(m); ev('Scroll' + m, { variant }); }
}, { passive: true });

// ---------- лічильник втрат ----------
const lossForm = document.getElementById('lossForm');
if (lossForm) {
  const out = (s) => lossForm.querySelector(s);
  const num = out('[data-loss]'), split = out('[data-split]'), vs = out('[data-vs]'), act = out('.loss-act');
  const fmt = (n) => Math.round(n).toLocaleString('uk-UA');
  const round = (n) => Math.round(n / 100) * 100;
  let sent = false, shown = 0, raf = 0;

  const animate = (to) => {
    cancelAnimationFrame(raf);
    const from = shown, t0 = performance.now();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (t) => {
      const k = reduced ? 1 : Math.min(1, (t - t0) / 700);
      shown = from + (to - from) * (1 - Math.pow(1 - k, 3));
      num.textContent = fmt(shown);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  lossForm.addEventListener('change', () => {
    const d = Object.fromEntries(new FormData(lossForm));
    lossForm.querySelectorAll('.q').forEach((q) => q.classList.toggle('done', !!q.querySelector('input:checked')));
    if (!d.rev || !d.price || !d.waste) return;
    const month = +d.rev * 30;
    const p = round(month * +d.price), w = round(month * +d.waste), total = p + w;
    lossForm.classList.add('ready');
    animate(total);
    split.textContent = `Ціни в меню: ≈ ${fmt(p)} грн · Списання: ≈ ${fmt(w)} грн`;
    const share = (210 / total) * 100;
    vs.textContent = `Застосунок коштує ≈ 210 грн на місяць — це ${share < 1 ? 'менше 1%' : `≈ ${Math.round(share)}%`} від цієї суми.`;
    act.hidden = false;
    if (!sent) { sent = true; ev('LossCalc', { value: total, currency: 'UAH', variant }); }
  });
  lossForm.addEventListener('submit', (e) => e.preventDefault());
}

// ---------- заявка «внесемо за вас» ----------
const help = document.getElementById('helpForm');
if (help) {
  help.addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = document.getElementById('helpStatus');
    const btn = help.querySelector('button[type=submit]');
    const d = Object.fromEntries(new FormData(help));
    const name = String(d.name || '').trim(), place = String(d.place || '').trim(), contact = String(d.contact || '').trim();
    const bad = !name ? 'hName' : !place ? 'hPlace' : contact.replace(/[^\d@a-zA-Z_]/g, '').length < 5 ? 'hContact' : '';
    if (bad) {
      st.className = 'status err';
      st.textContent = bad === 'hContact' ? 'Вкажіть телефон або нік у Telegram, щоб ми могли написати.' : 'Заповніть, будь ласка, усі три поля.';
      document.getElementById(bad).focus();
      return;
    }
    st.className = 'status'; st.textContent = 'Надсилаємо…'; btn.disabled = true;
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, place, contact, company: d.company || '', variant, page: location.search.slice(0, 200) }),
      });
      if (!r.ok) throw new Error('lead');
      std('Contact', { method: 'form' });
      ev('HelpRequest', { variant });
      help.reset();
      st.className = 'status ok';
      st.textContent = 'Дякуємо! Напишемо протягом дня. Щоб було швидше, надішліть фото меню нам в Instagram.';
    } catch {
      st.className = 'status err';
      st.textContent = 'Не вдалося надіслати. Напишіть нам в Instagram — посилання нижче.';
    } finally {
      btn.disabled = false;
    }
  });
}
