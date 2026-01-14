import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '200kb' }));

// ENV:
//   TELEGRAM_BOT_TOKEN=123:ABC...
// Optional (recommended) shared-secret to prevent random internet callers:
//   NOTIFY_SHARED_SECRET=some-long-random

function requireSecret(req) {
  const expected = process.env.NOTIFY_SHARED_SECRET;
  if (!expected) return true; // no auth configured
  const got = req.get('x-notify-secret') || '';
  return got === expected;
}

async function sendTelegram({ chatId, message }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('Missing TELEGRAM_BOT_TOKEN on server');
  if (!chatId) throw new Error('Missing telegramChatId');

  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      disable_web_page_preview: true,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    const msg = data?.description || `Telegram HTTP ${res.status}`;
    throw new Error(msg);
  }
  return { ok: true };
}

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/notify', async (req, res) => {
  try {
    if (!requireSecret(req)) {
      return res.status(401).json({ error: 'Unauthorized (bad x-notify-secret)' });
    }

    const { channel, message, telegramChatId } = req.body || {};
    if (!channel) return res.status(400).json({ error: 'Missing channel' });
    if (!message) return res.status(400).json({ error: 'Missing message' });

    if (channel === 'telegram') {
      await sendTelegram({ chatId: telegramChatId, message });
      return res.json({ ok: true });
    }

    // WhatsApp intentionally not implemented to keep this backend minimal and safe.
    if (channel === 'whatsapp') {
      return res.status(501).json({
        error: 'WhatsApp not implemented in this backend. Use Telegram or add Twilio integration.',
      });
    }

    if (channel === 'none') return res.json({ skipped: true });

    return res.status(400).json({ error: `Unknown channel: ${channel}` });
  } catch (e) {
    return res.status(500).json({ error: e?.message || String(e) });
  }
});

const port = process.env.PORT || 8787;
app.listen(port, () => {
  console.log(`Notify server listening on http://localhost:${port}`);
});
