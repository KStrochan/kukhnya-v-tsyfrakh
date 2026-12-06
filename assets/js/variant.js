// Перший екран під рекламу: заголовок збігається з тим, що людина бачила в оголошенні (utm_content).
// Звичайний скрипт одразу після першого екрана, щоб підміна сталася до першого малювання. Без мітки — звичайний екран.
(function () {
  var V = {
    f: {
      h: 'Фуд-кост 30% — це не <em>+30% до ціни</em>',
      p: 'Собівартість 100 грн + 30% = 130 грн, і продукти з\'їдають 77% ціни. Правильно: 100 ÷ 0,3 = 333 грн. Застосунок рахує це для кожної страви сам.',
      m: ['#loss', 'Скільки втрачає мій заклад?']
    },
    w: {
      h: 'Скільки грошей ваша кухня <em>викидає</em> щомісяця?',
      p: 'Записуйте списання за 10 секунд: що, скільки і чому. Застосунок порахує суму в гривнях і покаже, на чому заклад втрачає найбільше.',
      m: ['#loss', 'Скільки втрачає мій заклад?'],
      head: '<span>Списання · цей тиждень</span><span>грн</span>',
      rows: [['Моцарела', '2 кг', '680,00'], ['Молоко', '3 л', '126,00'], ['Булочки', '12 шт', '96,00'], ['Салат', '1,5 кг', '135,00'], ['Обід персоналу', '4 пор.', '220,00']],
      total: 'Списано за тиждень',
      fc: '<span>За місяць ≈ 5 400 грн</span><span class="pill">Видно, де втрати</span>'
    },
    s: {
      h: 'Постачальник підняв ціни. <em>А меню?</em>',
      p: 'Вносите нову ціну з накладної, і одразу видно, які страви тепер продаються майже в нуль і яку ціну поставити. Щотижня: що подорожчало і що це зачепило.',
      m: ['#loss', 'Скільки втрачає мій заклад?'],
      head: '<span>Моцарела: 300 → 360 грн/кг</span><span>+грн</span>',
      rows: [['Маргарита', '130 г', '7,80'], ['Пепероні', '130 г', '7,80'], ['Чотири сири', '210 г', '12,60'], ['Кальцоне', '160 г', '9,60'], ['Карбонара', '70 г', '4,20']],
      total: 'Собівартість зросла',
      fc: '<span>5 страв зачепило</span><span class="pill">Перерахувати ціни</span>'
    }
  };
  try {
    var c = (new URLSearchParams(location.search).get('utm_content') || '').toLowerCase();
    var key = /spysann/.test(c) ? 'w' : /postachal/.test(c) ? 's' : /fudkost|food/.test(c) ? 'f' : '';
    var v = V[key];
    if (!v) return;
    document.documentElement.setAttribute('data-variant', key);
    var hero = document.getElementById('hero');
    var h = hero.querySelector('h1');
    h.innerHTML = v.h;
    h.classList.add('long');
    hero.querySelector('.cap>p').textContent = v.p;
    var m = hero.querySelector('.cta-row .more');
    m.href = v.m[0];
    m.textContent = v.m[1];
    if (!v.rows) return;
    var lg = hero.querySelector('.ledger');
    lg.setAttribute('aria-label', v.total);
    lg.querySelector('.ledger-head').innerHTML = v.head;
    lg.querySelector('ol').innerHTML = v.rows.map(function (r) {
      return '<li class="on"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span></li>';
    }).join('');
    var sum = v.rows.reduce(function (a, r) { return a + parseFloat(r[2].replace(/\s/g, '').replace(',', '.')); }, 0);
    lg.querySelector('.ledger-total span').textContent = v.total;
    document.getElementById('ledgerTotal').textContent = sum.toFixed(2).replace('.', ',');
    document.getElementById('ledgerFc').innerHTML = v.fc;
  } catch (e) {}
})();
