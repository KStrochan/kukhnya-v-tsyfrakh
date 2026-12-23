// «Скільки з них ваші?»: обрали страву, поставили ціну — відповідь у заголовку. Без реєстрації.
// Далі всі кнопки сторінки несуть цю страву в застосунок, і там вона вже збережена.
// Той самий перелік у тому самому порядку — у застосунку: src/lib/starter/index.ts. Міняєте тут — міняйте й там.
// Рядок: назва, кількість для показу, частка від одиниці ціни, одиниця, ціна.
const DISHES = {
  pizza: { label: 'Піца', name: 'Пепероні 30 см', price: 249, lines: [['Тісто для піци', '315 г', .315, 'кг', 30], ['Соус томатний', '80 г', .08, 'кг', 110], ['Моцарела', '130 г', .13, 'кг', 330], ['Пепероні', '60 г', .06, 'кг', 520], ['Базилік', '4 г', .004, 'кг', 750]] },
  burger: { label: 'Бургер', name: 'Бургер класичний', price: 189, lines: [['Булочка для бургера', '1 шт', 1, 'шт', 12], ['Котлета яловича', '130 г', .13, 'кг', 290], ['Сир чедер', '20 г', .02, 'кг', 320], ['Соус для бургера', '25 г', .025, 'кг', 140], ['Салат і помідор', '25 г', .025, 'кг', 100]] },
  latte: { label: 'Лате', name: 'Лате 300 мл', price: 70, lines: [['Кава в зернах', '9 г', .009, 'кг', 700], ['Молоко', '230 мл', .23, 'л', 40], ['Стакан із кришкою', '1 шт', 1, 'шт', 2.9]] },
  shawarma: { label: 'Шаурма', name: 'Шаурма з куркою', price: 150, lines: [['Лаваш', '1 шт', 1, 'шт', 9], ['Куряче філе', '140 г', .14, 'кг', 190], ['Овочі для шаурми', '90 г', .09, 'кг', 50], ['Соус часниковий', '45 г', .045, 'кг', 120]] },
  borsch: { label: 'Борщ', name: 'Борщ з пампушками', price: 110, lines: [['Яловичина', '60 г', .06, 'кг', 300], ['Овочі для борщу', '200 г', .2, 'кг', 25], ['Сметана', '20 г', .02, 'кг', 140], ['Пампушки', '2 шт', 2, 'шт', 3]] },
  caesar: { label: 'Цезар', name: 'Цезар з куркою', price: 195, lines: [['Куряче філе', '90 г', .09, 'кг', 190], ['Салат романо', '90 г', .09, 'кг', 160], ['Пармезан', '15 г', .015, 'кг', 700], ['Соус цезар', '40 г', .04, 'кг', 180], ['Сухарики', '20 г', .02, 'кг', 90]] },
};
const START = 'https://app.kuhnyavcifrah.shop/start';
const TARGET = .3, EDGE = .35, STEP = 5, PER_DAY = 10;

const $ = (s, el = document) => el.querySelector(s);
const uah = (n, d = Number.isInteger(n) ? 0 : 2) => n.toLocaleString('uk-UA', { minimumFractionDigits: d, maximumFractionDigits: d });
const num = (s) => { const n = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return n > 0 && n <= 100000 ? Math.round(n * 100) / 100 : 0; };
const kop = (n) => Math.round(n * 100) / 100;
const send = (name, p) => {
  try { if (window.fbq) window.fbq('trackCustom', name, p); } catch {}
  try { if (window.clarity) window.clarity('event', name); } catch {}
};

const root = document.documentElement, form = $('#dishForm'), tool = $('#tool'), place = $('#try');
const pickView = $('[data-view=pick]', form), priceView = $('[data-view=price]', form);
const h1 = $('[data-h1]'), mineEl = $('[data-h1-mine]');
const question = [h1.textContent, mineEl.textContent];
const priceIn = $('#dishPrice'), list = $('[data-lines]'), partEl = $('.split i');
let key = '', costs = [], priced = false, saving = 0;

// ---------- рух ----------
// Анімація пояснює цифру: ціна спершу вся жовта, потім продукти забирають свою частину, і «ваші» тануть на очах.
// Кнопки працюють одразу, чекати кінця не треба. З «зменшити рух» усе стає на місце миттєво.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => calm.matches || document.hidden;
const EASE = 'cubic-bezier(.23,1,.32,1)';
const move = (el, frames, opt) => { if (el && !still()) el.animate(frames, { duration: 300, easing: EASE, ...opt }); };
const shown = { cost: 0, mine: 0, part: 0 };
let frame = 0;

function paint(v, d) {
  mineEl.textContent = v.mine >= 0 ? `Ваші ${uah(v.mine, d)} грн` : `Мінус ${uah(-v.mine, d)} грн`;
  partEl.style.transform = `scaleX(${v.part.toFixed(4)})`;
  $('[data-cost]').textContent = `${uah(v.cost, 2)} грн`;
  $('[data-mine]').textContent = `${uah(v.mine, 2)} грн`;
}

/** Смужка і всі числа йдуть одним рухом. Новий дотик підхоплює з того місця, де цифри зараз. */
function count(to, ms) {
  cancelAnimationFrame(frame);
  const d = Number.isInteger(to.mine) ? 0 : 2;
  if (!ms || still()) { Object.assign(shown, to); paint(to, d); return; }
  const from = { ...shown }, t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, now - t0) / ms), k = 1 - (1 - t) ** 3;
    for (const f in shown) shown[f] = t === 1 ? to[f] : from[f] + (to[f] - from[f]) * k;
    paint(shown, d);
    if (t < 1) frame = requestAnimationFrame(step);
  };
  paint(from, d);
  frame = requestAnimationFrame(step);
}

/** Адреса пам'ятає страву й ціну: #burger-169. Тому «назад» не викидає із сайту, а реклама може вести одразу на піцу. */
const parse = () => { const m = /^#([a-z]+)(?:-(\d+(?:\.\d+)?))?$/.exec(location.hash); return m && DISHES[m[1]] ? { key: m[1], price: num(m[2] || '') } : null; };

function open(next, price, story = false) {
  key = next;
  const d = DISHES[key];
  costs = d.lines.map((l) => l[4]);
  priceIn.value = uah(price || d.price).replace(/\s/g, '');
  $('[data-icon]').setAttribute('href', `#i-${key}`);
  $('[data-name]').textContent = d.name;
  list.replaceChildren(...d.lines.map((l, i) => {
    const row = document.createElement('label');
    row.innerHTML = '<span><b></b><small></small></span><input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next"><i></i>';
    $('b', row).textContent = l[0];
    $('small', row).textContent = l[1];
    $('i', row).textContent = `грн/${l[3]}`;
    const input = $('input', row);
    input.value = String(l[4]).replace('.', ',');
    input.addEventListener('input', () => { costs[i] = num(input.value); touch(); });
    input.addEventListener('focus', () => input.select());
    return row;
  }));
  pickView.hidden = true; priceView.hidden = false;
  root.classList.add('picking');
  if (story) {
    const menu = num(priceIn.value);
    Object.assign(shown, { cost: 0, mine: menu, part: 0 });
    render(1200);
    move($('.say', priceView), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 0, transform: 'translateY(8px)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 1250 });
    move($('[data-save]', priceView), [{ transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 500, delay: 1500, easing: 'ease-in-out' });
  } else render(0);
}

function close() {
  key = ''; clearTimeout(saving); cancelAnimationFrame(frame);
  pickView.hidden = false; priceView.hidden = true;
  root.classList.remove('picking');
  [h1.textContent, mineEl.textContent] = question;
  links(START, '7 днів безкоштовно', 'Лише email, без картки', false);
}

function links(url, bar, sub, ready) {
  document.querySelectorAll('[data-save]').forEach((a) => { a.href = url; });
  document.querySelectorAll('[data-cta]').forEach((a) => {
    a.href = url;
    if (a.closest('.m-buy')) a.textContent = ready ? 'Зберегти' : 'Спробувати';
    else if (!a.closest('.hero')) a.textContent = ready ? 'Зберегти розрахунок' : 'Спробувати безкоштовно';
  });
  $('[data-bar]').textContent = bar;
  $('[data-bar-sub]').textContent = sub;
}

function render(ms = 260) {
  const d = DISHES[key], menu = num(priceIn.value), ok = menu > 0 && costs.every((c) => c > 0);
  const say = $('[data-say]'), why = $('[data-why]');
  form.classList.toggle('empty', !ok);
  if (!ok) { cancelAnimationFrame(frame); form.classList.remove('good'); }
  h1.textContent = menu ? `${d.label} за ${uah(menu)} грн.` : `${d.label}.`;
  if (!ok) {
    mineEl.textContent = 'Скільки з них ваші?';
    say.textContent = menu ? 'Впишіть ціну кожного продукту' : 'Впишіть свою ціну в меню';
    why.textContent = '';
    links(START, '7 днів безкоштовно', 'Лише email, без картки', false);
    return;
  }
  const cost = kop(d.lines.reduce((s, l, i) => s + l[2] * costs[i], 0)), mine = kop(menu - cost), fc = cost / menu;
  const better = Math.ceil(Math.round(cost / TARGET * 100) / 100 / STEP) * STEP, gap = kop(better - menu);
  const percent = `${uah(fc * 100, 0)}%`;
  count({ cost, mine, part: Math.min(1, fc) }, ms);
  form.classList.toggle('good', fc <= TARGET);
  if (fc <= TARGET) {
    say.textContent = 'Ціна в нормі';
    why.textContent = `Продукти забирають ${percent} ціни. Порівняйте з іншими стравами.`;
  } else {
    say.textContent = fc > EDGE ? `Схоже, ціна занизька на ${uah(gap)} грн` : `До норми бракує ${uah(gap)} грн`;
    why.textContent = `За норми 30% було б ${uah(better)} грн. При ${PER_DAY} на день це ≈ ${uah(Math.round(gap * PER_DAY * 30 / 100) * 100)} грн на місяць.`;
  }
  links(`${START}?d=${key}&p=${menu}&c=${costs.join('_')}`, mine >= 0 ? `Ваші ${uah(mine)} грн` : `Мінус ${uah(-mine)} грн`, d.name, true);
  clearTimeout(saving); // Safari обмежує частоту змін адреси, тому не на кожну літеру
  saving = setTimeout(() => { if (key) history.replaceState(history.state, '', `#${key}-${menu}`); }, 300);
}

function touch() {
  if (!priced) { priced = true; send('DishPrice', { dish: key }); }
  render();
}

const toTop = () => { if (tool.getBoundingClientRect().top < 0) place.scrollIntoView(); };

pickView.addEventListener('click', (e) => {
  const b = e.target.closest('button[name=d]');
  if (!b) return;
  e.preventDefault();
  const from = $('svg', b).getBoundingClientRect();
  history.pushState({ dish: b.value }, '', `#${b.value}`);
  send('DishCalc', { dish: b.value });
  open(b.value, 0, true);
  // Іконка перелітає з плитки на своє місце: видно, що саме обрано.
  const icon = $('.picked svg'), to = icon.getBoundingClientRect();
  move(icon, [{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 420 });
  [...priceView.children].slice(1).forEach((el) => { if (!el.matches('.say,.btn')) move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); });
  toTop();
  tool.focus({ preventScroll: true });
});
$('[data-back]').addEventListener('click', () => {
  if (history.state && history.state.dish) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); close(); }
});
addEventListener('popstate', () => { const s = parse(); if (s) open(s.key, s.price); else if (key) close(); });
form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
  priceIn.value = uah(Math.max(STEP, num(priceIn.value) + Number(b.dataset.step))).replace(/\s/g, ''); touch();
  move(priceIn, [{ transform: `translateY(${b.dataset.step > 0 ? 10 : -10}px)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 180 });
}));
priceIn.addEventListener('input', touch);
priceIn.addEventListener('focus', () => priceIn.select());
form.addEventListener('submit', (e) => { e.preventDefault(); document.activeElement.blur(); });
if (root.dataset.variant === 's') $('.lines', priceView).open = true; // реклама про постачальника: ціни продуктів одразу на видноті

const start = parse();
if (start) { open(start.key, start.price, !start.price); place.scrollIntoView({ behavior: 'instant' }); } // прийшли з реклами на /#pizza: показуємо ту саму історію

// Якщо людина кілька секунд нічого не обирає, іконки один раз підстрибують: «сюди можна натиснути».
let hint = 0;
const near = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  near.disconnect();
  hint = setTimeout(() => {
    if (key || form.hidden) return;
    pickView.querySelectorAll('svg').forEach((el, i) => move(el, [{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 420, delay: i * 80, easing: 'ease-in-out' }));
  }, 2500);
}, { threshold: .6 });
near.observe(tool);
tool.addEventListener('pointerdown', () => { near.disconnect(); clearTimeout(hint); }, { once: true });

// Реклама про списання: замість страви спершу лічильник втрат, а він веде до страви.
if (root.dataset.variant === 'w' && !start) {
  form.hidden = true; $('#lossForm').hidden = false;
  [h1.textContent, mineEl.textContent] = ['Скільки ваша кухня', 'викидає щомісяця?'];
  $('[data-to-dish]').addEventListener('click', () => { [h1.textContent, mineEl.textContent] = question; });
}

// ---------- плашка внизу телефона ----------
const bar = $('.m-buy'), blockers = new Set();
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) blockers.add(e.target); else blockers.delete(e.target); });
  bar.classList.toggle('show', blockers.size === 0);
}, { threshold: .02 });
// На екрані завжди одна червона кнопка: де є своя, плашка ховається.
[tool, $('#orderForm'), ...document.querySelectorAll('.hero .btn, .sec [data-cta], .end')].forEach((el) => io.observe(el));

// ---------- поява під час прокрутки ----------
// Ховаємо лише те, що ще нижче екрана, і лише коли скрипт працює: без нього сторінка видима повністю.
if (!still() && 'IntersectionObserver' in window) {
  const watch = (sel, before, after, margin) => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      if (after) e.target.classList.add(after); else e.target.classList.remove(before);
      seen.unobserve(e.target);
    }), { rootMargin: `0px 0px -${margin}% 0px` });
    document.querySelectorAll(sel).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * (1 - margin / 100)) return;
      el.classList.add(before);
      seen.observe(el);
    });
  };
  watch('.shots li', 'wait', 'in', 12);
  watch('.days', 'hold', '', 25);
  watch('.pie', 'hold', '', 45); // піца показується цілою і втрачає шматки, коли доходить до середини екрана
}
