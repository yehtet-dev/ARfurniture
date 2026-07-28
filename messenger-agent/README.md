# Furniture Messenger Sales Agent

**AI Automation Specialist · n8n · Gemini · Facebook Messenger · AR commerce**

This directory contains the documentation, contracts, and sample data for a
Myanmar furniture and home-decoration sales agent. The agent will later be
implemented as import-ready n8n workflows, following the structural conventions
of the cosmetics Messenger agent while adapting the business rules to furniture.

All prices, dimensions, fees, lead times, and stock values in `data/` are
**sample placeholders for the shop owner to replace**. They are not production
catalog data.

## Sales flow

1. A customer opens Messenger from the AR app, browses products, or asks a
   Burmese-language product question.
2. Facebook sends the referral or message event to the n8n webhook.
3. The Gemini sales agent identifies the intent and keeps a per-sender cart.
4. Catalog, product-information, room-fit, cart, quote, checkout, and payment
   tools read or write Google Sheets and n8n Data Tables.
5. The quote includes stock or pre-order timing, township delivery, assembly,
   discount, deposit, balance, and warranty information.
6. Payment and exceptional cases go through a Telegram admin loop.
7. The agent can send the customer back to the AR app to try the selected
   product in their room.

```mermaid
flowchart TB
    subgraph Customer["Customer (Facebook Messenger)"]
        C1["Sends Burmese message / image / menu click"]
    end

    subgraph AR["AR Furniture App"]
        AR1["Opens product or category deep link"]
        AR2["Try product in room"]
    end

    subgraph n8n["n8n Orchestration"]
        FB["Facebook Webhook"]
        SA["AI Sales Agent (Gemini)"]
        CB["Catalog Carousel"]
        PI["Product Info & Room-Fit Tools"]
        UC["Cart & Quote"]
        CF["Checkout Form"]
        PV["Payment Verification"]
        AH["Admin Handover"]
        ARH["AR Lead Webhook"]
        TR["Telegram Admin Handler"]
    end

    subgraph Data["Data"]
        GS["Google Sheets\nInventory · Orders · Delivery Fees · Leads"]
        DT["n8n Data Tables\nActive Carts · Pending Orders"]
    end

    subgraph Admin["Admin (Telegram)"]
        A1["Approve quote\nConfirm payment\nHandle exceptions"]
    end

    AR1 --> FB
    C1 --> FB --> SA
    SA -- Browse --> CB --> GS --> C1
    SA -- Product / room fit --> PI --> GS
    SA -- Cart / quote --> UC --> DT
    UC --> GS
    SA -- Checkout --> CF --> UC
    SA -- Payment --> PV --> A1
    A1 --> TR --> PV --> GS
    SA -- Human help --> AH --> A1
    AR2 --> ARH --> GS
    SA -- Try in room --> AR2
```

## Tech stack

| Layer | Tools |
| --- | --- |
| Automation platform | n8n native nodes and LangChain nodes |
| LLM | Gemini 2.5 via OpenRouter |
| Messaging | Facebook Messenger Graph API |
| Admin loop | Telegram |
| Inventory, orders, fees, leads | Google Sheets |
| Cart and pending-order state | n8n Data Tables |
| AR integration | Product IDs, Messenger deep links, AR lead webhook |
| Customer language | Burmese Unicode; internal documentation in English |

## Build phases

- **P1 — Data model & contracts — Done:** schema documentation, AR contract, and
  sample CSV data.
- **P2 — Main agent workflow — Done:** Facebook GET verification, POST
  messaging webhook, Gemini agent, Burmese routing, and response handling.
- **P3 — Catalog carousel + product info/room-fit tools — Done:** category
  browsing, product details, dimensions, and deterministic room-fit guidance.
- **P4 — Cart + quote — Done:** stock/pre-order handling, delivery fee,
  assembly fee, discount, 30% deposit, balance, warranty, and Telegram admin
  approval.
- **P5 — Checkout form + payment verification + Telegram admin handler —
  Planned:** checkout collection, payment-slip verification, and admin
  confirmation loop.
- **P6 — Admin handover + AR lead capture — Planned:** human escalation,
  Facebook thread control, and the AR lead webhook.

## How furniture differs from the cosmetics agent

The furniture agent does **not** use bulk price tiers. Instead it must explain:

- dimensions and whether a product fits the customer's room;
- stock versus pre-order status and the pre-order lead time;
- township-based delivery fee and any bulky-item surcharge;
- assembly requirement and assembly fee;
- a 30% deposit for pre-order or made-to-order items;
- warranty duration per item; and
- the AR “try it in your room” link.

The agent must read all prices, dimensions, fees, stock values, and lead times
from the data stores. It must never invent a number.

## Setup

Phase 1 setup is documented in:

- [`docs/data-model.md`](docs/data-model.md) — authoritative sheets and Data
  Table schemas plus business rules.
- [`docs/ar-integration.md`](docs/ar-integration.md) — shared Product_ID,
  Messenger referral payloads, AR links, and the future lead webhook.
- [`data/inventory-sample.csv`](data/inventory-sample.csv) — 12 sample rows
  matching the current AR catalog.
- [`data/delivery-fees-sample.csv`](data/delivery-fees-sample.csv) — sample
  township and city delivery fees.

Replace every sample value with the shop owner's approved catalog and fee data
before connecting the later-phase workflows.

## Workflows

| Workflow | Purpose | Tool name(s) exposed | Phase |
| --- | --- | --- | --- |
| [`Furniture Sales Agent.json`](workflows/Furniture%20Sales%20Agent.json) | Facebook verification and messaging webhooks, event normalization, referral routing, Burmese welcome menu, typing indicator, Gemini agent, memory, and Messenger response | Attached tool host; no direct sub-workflow tool | P2 |
| [`Furniture - Catalog Browser.json`](workflows/Furniture%20-%20Catalog%20Browser.json) | Reads `Inventory`, filters by category or room, and sends a Burmese product carousel | `show_product_carousel` | P3 |
| [`Furniture - Product Info.json`](workflows/Furniture%20-%20Product%20Info.json) | Resolves product details and performs deterministic room-fit checks | `check_price_and_info`, `check_room_fit` | P3 |
| [`Furniture - Update Cart.json`](workflows/Furniture%20-%20Update%20Cart.json) | Reads and updates the sender's `Active_Carts` row with current Inventory snapshots and quantity caps | `update_cart_db` | P4 |
| [`Furniture - Quote Builder.json`](workflows/Furniture%20-%20Quote%20Builder.json) | Revalidates the cart, calculates delivery, bulky surcharge, assembly, deposit, warranty, and admin approval | `get_quote` | P4 |

The P2 file is intentionally the conversational spine. The P3 catalog,
product-information, and room-fit tools are now attached to this same
`Furniture Sales Agent.json` file as `toolWorkflow` nodes. P4–P6 will add cart
and quote, checkout, payment verification, Telegram admin, handover, and AR
lead tools to the same main workflow.

### Messenger postback conventions

Catalog cards use these exact postback payloads:

- `INFO_<id>` — request product details from `check_price_and_info`.
- `BUY_<id>` — begin the purchase flow for that product; later phases connect
  the cart and quote tools.

The `<id>` is the exact `Product_ID` shared with the AR catalog, such as
`INFO_bed` or `BUY_marble-coffee-table`.

### Telegram admin commands

When `get_quote` is called with `action=confirm_order`, the Quote Builder
stores the pending order, sends the full breakdown to the configured Telegram
admin chat, and waits for a reply to that notification. Reply to the Telegram
notification with one of these exact commands:

- `approve` — approve the quoted order.
- `reject` — reject the quoted order.

The existing Telegram Admin Response Handler pattern identifies the order from
the replied-to notification. The Quote Builder includes the customer sender
reference, order breakdown, and `SystemRef` resume URL in that notification.
Configure the Telegram credential and `YOUR_CHAT_ID`, then configure the
handler to POST its `approved` or `rejected` JSON result to the `SystemRef` URL.
The Wait node uses the `YOUR_WEBHOOK_ID` placeholder and resumes the same n8n
execution after that POST.

### n8n Data Tables

The cart and pending-order nodes ship with the placeholders
`YOUR_ACTIVE_CARTS_TABLE_ID` and `YOUR_PENDING_ORDER_TABLE_ID`. Create two Data
Tables named `Active_Carts` and `Pending_Order` with the columns listed in
[`docs/data-model.md`](docs/data-model.md), then reselect them in every Data
Table node after import. Do not point these nodes at another shop's tables.

### Webhook setup

1. Import `workflows/Furniture Sales Agent.json` into the same n8n instance used
   for the later phases.
2. Configure the Facebook Graph API credential on the HTTP Request nodes and
   replace the `YOUR_PAGE_ACCESS_TOKEN` placeholder through the approved
   deployment configuration.
3. Configure the Facebook Page webhook callback URL using the n8n webhook path
   `walone-furniture`.
4. Set Facebook's verify token to the same value as `YOUR_VERIFY_TOKEN` in the
   GET verification node, then subscribe the Page to messaging events.
