# Telegram Furniture Sales Agent

T2 provides the Telegram channel core for the Walone Furniture demo. It is
implemented as an importable n8n workflow at
[`workflows/Telegram Sales Agent.json`](workflows/Telegram%20Sales%20Agent.json).
It currently normalizes Telegram updates, preserves AR `/start` referrals,
shows a Burmese inline menu, and sends constrained Burmese replies through
OpenRouter Gemini 2.5 Pro.

Catalog lookup, cart management, quotes, checkout, payment-slip verification,
Telegram admin approval, order write-back, and human handover are **not
implemented in T2**. They are planned for T3–T6.

## Setup placeholders

Configure these values in the deployment environment or imported n8n
credentials; do not commit real values:

- `YOUR_TELEGRAM_BOT_TOKEN` — token from `@BotFather`; attach it to the
  Telegram Trigger and Telegram send nodes.
- `YOUR_TELEGRAM_BOT_USERNAME` — `AR_Furniture_bot`, without `@`, for referral
  documentation and deployment checks.
- `YOUR_TELEGRAM_ADMIN_CHAT_ID` — reserved for the later admin workflow.
- `YOUR_GOOGLE_SHEET_ID` — shared shop workbook used by T3–T6.
- `YOUR_AR_APP_URL` — AR viewer base URL used by later catalog responses.
- `YOUR_OPENROUTER_CREDENTIAL` — n8n credential containing the OpenRouter API
  key; the model is `google/gemini-2.5-pro`.

The workflow intentionally exports without production credentials. Assign the
Telegram API and OpenRouter credentials after import.

## Bot setup

1. Open `@BotFather`, create or select `@AR_Furniture_bot`, and keep the token
   private.
2. Import the workflow into the target n8n instance.
3. Attach the Telegram bot credential to `Telegram Trigger`, `Send Telegram
   Typing`, `Send Telegram Welcome Menu`, and `Send Telegram Response`.
4. Attach the OpenRouter credential to `Telegram OpenRouter Chat Model`.
5. Activate the workflow. n8n registers the Telegram Trigger webhook; do not
   configure a second webhook for the same bot token.
6. Send `/start`, a Burmese greeting, a callback button, and an AR referral to
   the bot as a smoke test.

## Contracts

See [`docs/integration-contract.md`](docs/integration-contract.md) for the
shared `tg:<chatId>` state key, `/start` grammar, callback data, and HTML
escaping rules.

The AR app creates referrals such as:

```text
https://t.me/AR_Furniture_bot?start=product_armchair
https://t.me/AR_Furniture_bot?start=support
```

## Current limitations

- T2 does not read Inventory or call any catalog/cart/quote tools.
- T2 does not collect checkout fields or verify payment images.
- T2 does not notify or wait for a Telegram admin.
- T2 does not write Orders, update stock, or send leads.
- T2 does not claim that a Telegram customer sales agent is complete beyond
  this core routing and constrained reply workflow.
