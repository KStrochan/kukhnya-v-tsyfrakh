# Кухня в цифрах

Лендинг застосунку «Кухня в цифрах» (kuhnyavcifrah.shop): калькулятор собівартості й фуд-косту для ресторанів, кафе і піцерій. Сам застосунок — окремий приватний репозиторій `kukhnya-v-tsyfrakh-app` (app.kuhnyavcifrah.shop).

Статичний сайт без збірки: HTML + CSS + JS-модулі, шрифти — у `fonts/`. Оплату доступу обробляють серверні функції Vercel `api/checkout.js` і `api/creem-webhook.js`, листи йдуть через Resend.

**Дизайн.** Спершу телефон, одна дія на екрані. Порядок сторінки: що це за продукт і для кого, своя страва (`#try`), як працює, кому підійде, що робить, приклад на піці, ціна. Усі кнопки, поки страву не обрано, ведуть до калькулятора: спершу результат, email потім. Повз калькулятор до реєстрації веде лише посилання «Моєї страви тут немає». Реклама з міткою `utm_content` міняє лише заголовок першого екрана (`variant.js`), пояснення про продукт лишається завжди. Кольори мають постійні ролі: жовтий — гроші закладу, темний — продукти й тло першого екрана, червоний — лише дія. Заголовки — Sofia Sans Extra Condensed, як в Instagram, текст — Onest, як у застосунку. Смужка «продукти / ваші» однакова на лендингу, на сторінці входу і в застосунку (`src/components/MoneySplit.tsx`). Іконки страв — Phosphor (MIT). Скріни `img/shot-*.webp` зняті з прикладу піцерії в застосунку, де «Пепероні» коштує так само, як у калькуляторі: 249 грн, продукти 95,35 грн.

**Рух.** Текст, заголовки й скріни видно одразу, під час прокрутки нічого не «з'являється»: при швидкому гортанні з телефона це давало порожні екрани. Рухається лише декор: смужка й цифри калькулятора, шматки піци, лінія «7 днів», відгук на дотик. До 300 мс, затримка до 150 мс, спостерігач спрацьовує за 20% екрана наперед. Лише `transform` і `opacity`, без бібліотек. З «зменшити рух» усе статично, без JS усе видимо.

**Своя страва → застосунок.** `assets/js/dish.js` додає страву до кнопок: `/start?d=burger&p=169&c=12_290_320_140_100` (страва, ціна в меню, ціни продуктів по порядку). Застосунок показує її на сторінці входу і зберігає після введення email. Адреса пам'ятає страву й ціну (`/#burger-169`), тому реклама може вести одразу на потрібну: `/#pizza`. Короткі адреси для відео і профілів: `/calc`, `/pizza`, `/burger`, `/latte`, `/shawarma`, `/borsch`, `/caesar` (`redirects` у `vercel.json`). Перелік страв є у двох місцях: тут і в застосунку (`src/lib/starter/index.ts`), порядок продуктів має збігатися. Події: `DishCalc` (обрали страву), `DishPrice` (поставили свою ціну).

## Оплата

7 днів після першого входу застосунок безкоштовний. Далі — підписка через [Creem](https://www.creem.io) (продавець і платіжний сервіс; картка, Apple Pay, Google Pay): $4.99 на місяць або $35.99 на рік, податки включено. Виплати — на банківський рахунок власника.

1. Покупець у блоці «Тарифи» обирає місяць чи рік і вводить email, з яким входить у застосунок.
2. `api/checkout.js` створює сесію оплати в Creem з цим email і перекидає на сторінку оплати. Після оплати — `dyakuyu.html`.
3. Creem викликає `api/creem-webhook.js` (подія `checkout.completed`, далі щомісяця/щороку `subscription.paid`). Webhook перевіряє підпис і викликає в базі застосунку `grant_paid_access(email, до_дати)`: доступ подовжується до кінця оплаченого періоду + 1 день. Повернення коштів (`refund.created`) чи чарджбек (`dispute.created`) одразу закривають оплачений доступ (`revoke_paid_access`), власнику йде лист. Якщо покупець ще не входив, акаунт створюється, і він просто входить з цим email.
4. Після першої оплати покупцю йде лист «Доступ активовано», власнику — «Нова підписка». Продовження проходять тихо.

Тарифи (product id обох режимів) — у `api/_creem.js`, зі сторінки приходить тільки назва тарифу (`month` / `year`). Код — `assets/js/main.js`, `api/checkout.js`, `api/creem-webhook.js`, `api/_creem.js`, `api/_mail.js`.

## Листи пробного періоду

`api/cron/trial-emails.js` (відповідає лише Vercel Cron) щодня о 09:00 за Києвом (Vercel Cron, `vercel.json`) бере з бази тих, кому належить лист (`trial_email_batch`), і надсилає один із чотирьох: привітання з першими кроками, «залишилось 2 дні» (з кількістю внесених продуктів і страв), «пробний закінчується» і через два дні після кінця «Що завадило?» з одним питанням (`feedback`). База пам'ятає відправлене (`trial_emails`), тож повторний запуск нічого не дублює; тим, хто оплатив, листи не йдуть. Відповіді приходять на hello@kuhnyavcifrah.shop.

## Meta Pixel

Id — у `assets/js/pixel.js` (і в застосунку — `src/lib/analytics.ts`). Порожній id = піксель вимкнено. Події: `PageView`, `ClickTry`, `CTAClick`, `DishCalc` (власні), `InitiateCheckout` (перехід до оплати), `Purchase` (сторінка «Дякуємо»), у застосунку — `Lead`, коли людина залишила email, `StartTrial` і `CompleteRegistration` при першому вході.

## Vercel Web Analytics

Вмикається у вкладці Analytics проєкту. Скрипт іде з власного домену (`/_vercel/insights/script.js`), тому CSP міняти не треба. Власні події: `landing_cta_click` (`location`: hero, calculator, pricing, footer, sticky) і `calculator_dish_selected` (`dish`). У Vercel їх видно лише на платному тарифі, тому ті самі назви йдуть і мітками в Clarity. Файл `pixel.js` усюди підключайте з однаковим `?v=`: інакше браузер виконає його двічі, і кліки порахуються двічі.

## Заголовки безпеки

У `vercel.json`: CSP (скрипти лише свої й піксель Meta, без вбудовування сайту в чужі сторінки), HSTS, X-Frame-Options, Permissions-Policy. Новий зовнішній скрипт, шрифт чи картинку треба дописати в CSP, інакше браузер їх заблокує.

## Деплой на Vercel

1. New Project → імпортуйте цей репозиторій. Framework Preset: **Other**, Build Command порожній, Output Directory — корінь.
2. Settings → Environment Variables:
   - пошта (Resend): `SMTP_HOST=smtp.resend.com`, `SMTP_PORT=465`, `SMTP_USER=resend`, `SMTP_PASS` — API-ключ Resend (Secret), `MAIL_FROM` — `Кухня в цифрах <hello@kuhnyavcifrah.shop>`, `OWNER_EMAIL` — куди сповіщення;
   - Creem: `CREEM_API_KEY` і `CREEM_WEBHOOK_SECRET` (Secret). Тестовий ключ (`creem_test_…`) сам вмикає тестовий режим і тестові товари; бойовий — бойові. Id товарів обох режимів — у `api/_creem.js`;
   - Supabase застосунку: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` — секретний ключ (Secret);
3. У Creem → Developers → Webhooks додати `https://kuhnyavcifrah.shop/api/creem-webhook`.
4. Redeploy.

## SEO

- `title`, `description`, canonical, Open Graph і Twitter-картка (`img/og.png`, 1200×630).
- JSON-LD: Organization, WebSite, SoftwareApplication з тарифами, FAQPage.
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, favicon SVG.
- Шрифти віддаються з власного домену з довгим кешем, а CSS і JS — з перевіркою свіжості при кожному заході (`vercel.json`), щоб після оновлення ніхто не отримав стару версію скриптів.

**Пошта для звернень** — hello@kuhnyavcifrah.shop: скринька в Resend → Inboxes (MX `@` → receive-euw1.forge.rmta.net у GoDaddy).

**Домен** — kuhnyavcifrah.shop (DNS у GoDaddy: A `@` → Vercel, CNAME `www` і `app` → Vercel). Адреса прописана в `index.html`, `privacy.html`, `oferta.html`, `robots.txt` і `sitemap.xml`.

## Фото і відео

`assets/media/`: кліпи і кадри Mixkit під ліцензією Stock Video Free License (комерційне використання дозволено, авторство не обов'язкове): [тісто](https://mixkit.co/free-stock-video/chef-shaping-a-pizza-42469/), [соус](https://mixkit.co/free-stock-video/putting-sauce-on-pizza-dough-42473/), [сир](https://mixkit.co/free-stock-video/spreading-cheese-on-a-pizza-42475/), [піч](https://mixkit.co/free-stock-video/hot-oven-baking-pizzas-42481/), [кухар із тістом](https://mixkit.co/free-stock-video/chef-doing-acrobatics-with-the-dough-of-a-pizza-42472/), [нарізана піца](https://mixkit.co/free-stock-video/pizza-while-someone-takes-a-slice-42487/), [кухня](https://mixkit.co/free-stock-video/chef-working-in-a-large-kitchen-43048/), [калькулятор](https://mixkit.co/free-stock-video/woman-doing-accounts-on-a-calculator-4533/). У Mixkit є і кліпи «лише для особистого використання», тож перед заміною перевіряйте ліцензію на сторінці кліпу.

`pie-720/1080/1600.webp` — це кадр «нарізана піца», збільшений і відкорегований за кольором. Суми під ним пораховані з тих самих цін, що й піца в `dish.js` (95,35 із 249 грн = 38%, тобто 3 шматки з 8). Міняєте ціни піци там — перерахуйте і тут, у секції `#slices`. Відео сторінка не використовує: так вона швидше відкривається на мобільному інтернеті.
