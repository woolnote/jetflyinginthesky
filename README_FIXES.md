# What I changed (Jan 13, 2026)

## 1) Telegram notification reliability
- **EVENT auto-switch now sends Telegram notifications** when the WebSocket detects an impulse and `instantDecisionOnEvent()` produces a decision.
- Added **dedupe / rate-limit** to avoid spam when the socket fires bursts.

## 2) Removed duplicate DOMContentLoaded hook
- Your `script.js` had **two** `DOMContentLoaded` blocks; this can cause double binding and unpredictable UI state.
- Consolidated into **one** boot sequence and added missing manual EVENT button bindings there.

## 3) Added a minimal backend (required)
Telegram bot tokens must never be shipped to GitHub Pages. The frontend continues to call:
- `POST {backendUrl}/api/notify`

A minimal Node backend is included at `backend/`.

---

# How to verify Telegram works (fast checklist)
1. Start backend:
   ```bash
   cd backend
   npm i
   # create backend/.env with TELEGRAM_BOT_TOKEN
   npm start
   ```
2. In the dashboard Notifications panel:
   - Channel: `Telegram`
   - Telegram Chat ID: (your chat id)
   - Backend URL: `http://localhost:8787`
   - Click **Save** → click **Test**
3. Trigger:
   - Click **手動觸發 EVENT** or **EVENT BUY/SELL** and verify you get the message.
   - Then enable EVENT auto-switch and wait for a socket trigger; you should get an `[EVENT]` message.

If **Test** fails, the error message shown in UI should be actionable (token/chatId/server).
