// Перший екран під рекламу: заголовок збігається з тим, що людина бачила в оголошенні (utm_content).
// Звичайний скрипт одразу після першого екрана, щоб підміна сталася до першого малювання. Без мітки — звичайний екран.
(function () {
  // Перший рядок — гачок з реклами, а підзаголовок завжди пояснює, що це за продукт і для кого.
  var V = {
    f: ['Фуд-кост 30%', 'це не +30% до ціни', '«Кухня в цифрах» рахує собівартість страв і правильну ціну за вас. Застосунок для ресторанів, кафе, кав\'ярень і піцерій.'],
    s: ['Постачальник підняв', 'ціни. А ваше меню?', '«Кухня в цифрах» перераховує всі страви, щойно ви впишете нову ціну з накладної. Застосунок для ресторанів, кафе, кав\'ярень і піцерій.'],
    w: ['Скільки ваша кухня', 'викидає щомісяця?', '«Кухня в цифрах» рахує списання і собівартість страв. Застосунок для ресторанів, кафе, кав\'ярень і піцерій.']
  };
  try {
    var c = (new URLSearchParams(location.search).get('utm_content') || '').toLowerCase();
    var key = /spysann/.test(c) ? 'w' : /postachal/.test(c) ? 's' : /fudkost|food/.test(c) ? 'f' : '';
    var v = V[key];
    if (!v) return;
    document.documentElement.setAttribute('data-variant', key);
    var h = document.querySelector('.hero h1');
    h.querySelector('[data-hook]').textContent = v[0];
    h.querySelector('[data-hook-2]').textContent = v[1];
    h.className = 'big long';
    document.querySelector('[data-sub]').textContent = v[2];
    if (key === 'w') document.querySelector('[data-go-note]').textContent = 'Порахуйте свої втрати за 10 секунд';
  } catch (e) {}
})();
