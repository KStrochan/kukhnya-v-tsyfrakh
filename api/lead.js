// Заявка «внесемо меню за вас»: лист власнику з контактом закладу.
import { mailer, sendToOwner } from './_mail.js';

const clean = (s, n) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').slice(0, n).trim();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const b = req.body || {};
  // Поле-пастка для ботів: людина його не бачить і не заповнює.
  if (clean(b.company, 100)) return res.status(200).json({ ok: true });
  const name = clean(b.name, 80), place = clean(b.place, 120), contact = clean(b.contact, 80);
  if (!name || !place || contact.replace(/[^\d@a-zA-Z_]/g, '').length < 5) return res.status(400).json({ ok: false });
  if (!process.env.SMTP_USER && process.env.SMTP_HOST !== 'json') return res.status(503).json({ ok: false });

  const lines = [
    `Ім'я: ${name}`,
    `Заклад: ${place}`,
    `Контакт: ${contact}`,
    `Перший екран: ${clean(b.variant, 20) || 'default'}`,
    `Мітки: ${clean(b.page, 200) || '—'}`,
    `Час: ${new Date().toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv' })}`,
    '',
    'Пообіцяли: написати протягом дня і безкоштовно внести перші 10 техкарт.',
  ];
  try {
    await sendToOwner(mailer(), `Заявка: внести меню — ${place}`, lines);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('lead mail', e?.message);
    return res.status(502).json({ ok: false });
  }
}
