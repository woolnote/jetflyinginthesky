# Notify Server (Telegram)

This backend is required because Telegram bot tokens must **not** be exposed in `script.js` / `index.html`.

## 1) Setup

```bash
cd backend
npm i
```

## 2) Create `.env`

```bash
TELEGRAM_BOT_TOKEN=123456:ABC...  # your bot token
PORT=8787
```

## 3) Run

```bash
npm start
```

## 4) Frontend settings

On the dashboard:
- Channel: `Telegram`
- Telegram Chat ID: your chat id
- Backend URL: `http://localhost:8787`
- Click **Save**, then **Test**

If you deploy this server, change `Backend URL` to your public HTTPS endpoint.
