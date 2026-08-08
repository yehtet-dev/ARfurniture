# AR ↔ sales-channel integration contract

This contract defines how the AR app and the Messenger agent identify
the same furniture products. The values below are based on the current
`src/threejs-scene-init.js` catalog.

## Shared product key

The shared key is `Product_ID`. Every `Product_ID` in the `Inventory` Google
Sheet **must exactly equal** an `id` in `modelsCatalog`.

Current AR model IDs:

1. `armchair`
2. `dresser`
3. `coffee-table`
4. `frog-chair`
5. `modern-wood-door`
6. `modern-door`
7. `bed`
8. `bed-minecraft`
9. `modern-wardrobe`
10. `wooden-wardrobe`
11. `table-lamp`
12. `tree-lamp`

The image and GLB URLs currently used by these models are copied into
`data/inventory-sample.csv` as sample catalog data. The shop owner must review
all sample names, dimensions, prices, stock, and fees before production use.

## Inbound Messenger deep links

The AR app opens Messenger with:

```text
https://m.me/YOUR_PAGE_USERNAME?ref=<payload>
```

Payload grammar:

```text
<payload> ::= product_<PRODUCT_ID>[__s<SESSION_ID>]
            | browse_<CATEGORY>[__s<SESSION_ID>]
            | support[__s<SESSION_ID>]
```

Examples:

```text
https://m.me/YOUR_PAGE_USERNAME?ref=product_bed
https://m.me/YOUR_PAGE_USERNAME?ref=product_bed__sA7F3K9
https://m.me/YOUR_PAGE_USERNAME?ref=browse_Living_Room__sA7F3K9
https://m.me/YOUR_PAGE_USERNAME?ref=support
```

The `__s<SESSION_ID>` suffix is optional. The client-generated session ID is
random and is not a customer identifier.

## Outbound Telegram bot deep links

The AR app opens the configured Telegram bot with:

```text
https://t.me/<BOT_USERNAME>?start=<payload>
```

The product payload grammar is:

```text
<payload> ::= product_<PRODUCT_ID> | support
```

For example:

```text
https://t.me/AR_Furniture_bot?start=product_armchair
https://t.me/AR_Furniture_bot?start=support
```

Telegram delivers the payload to the bot as `/start <payload>`. The payload
must be at most 64 characters and contain only `A-Z`, `a-z`, `0-9`, `_`, or
`-`. The AR app copies the human-readable Burmese order text separately
because a structured `start` referral cannot also prefill that text.

### Existing-thread referral event

When a person opens the link in an existing Messenger thread, the page can
receive the referral in `messaging[].referral`:

```json
{
  "object": "page",
  "entry": [
    {
      "id": "YOUR_PAGE_ID",
      "time": 1700000000000,
      "messaging": [
        {
          "sender": { "id": "0" },
          "recipient": { "id": "YOUR_PAGE_ID" },
          "timestamp": 1700000000000,
          "referral": {
            "ref": "product_bed__sA7F3K9",
            "source": "SHORTLINK",
            "type": "OPEN_THREAD"
          }
        }
      ]
    }
  ]
}
```

### First-time Get Started referral event

When a first-time user taps Get Started, the referral can be nested under
`messaging[].postback.referral`:

```json
{
  "object": "page",
  "entry": [
    {
      "id": "YOUR_PAGE_ID",
      "time": 1700000000000,
      "messaging": [
        {
          "sender": { "id": "0" },
          "recipient": { "id": "YOUR_PAGE_ID" },
          "timestamp": 1700000000000,
          "postback": {
            "title": "Get Started",
            "payload": "GET_STARTED",
            "referral": {
              "ref": "product_bed__sA7F3K9",
              "source": "SHORTLINK",
              "type": "OPEN_THREAD"
            }
          }
        }
      ]
    }
  ]
}
```

The agent **must parse both locations**:

- `messaging[0].referral.ref`
- `messaging[0].postback.referral.ref`

After parsing, it must validate the `PRODUCT_ID` against `Inventory` and open
the conversation already talking about that product. For example, a
`product_bed` referral should produce Burmese copy such as:
`ကုတင်ကို အခန်းထဲမှာ စမ်းကြည့်ပြီး ဝယ်ယူရန် အချက်အလက်တွေကို ပြောပြပေးပါမယ်ရှင်။`
It must not make the customer repeat which product they selected.

## Outbound AR links

Carousel and button responses should link back to:

```text
YOUR_AR_APP_URL/?product=<PRODUCT_ID>
```

Current limitation: the AR app does **not yet read the `product` query
parameter**, so the link opens the catalog rather than the requested product.
Product_ID values must stay synchronized on both sides when products change.

## AR lead webhook (P6, implemented)

`Furniture - AR Lead Capture.json` accepts a POST JSON body at:

```text
/webhook/walone-ar-lead
```

```json
{
  "event": "ar_placed",
  "sessionId": "A7F3K9",
  "productId": "armchair",
  "productIds": ["armchair"],
  "senderRef": "0",
  "device": "mobile",
  "timestamp": "2026-01-15T10:30:00Z"
}
```

`event` must be one of:

- `ar_view`
- `ar_placed`
- `ar_photo`
- `ar_share`
- `cta_messenger`

`productId` is the primary selected product. `productIds` may carry multiple
products from a session. `senderRef` is an optional Messenger correlation
reference, not a place to store a customer profile. The workflow validates the
event, Product_ID values, and non-PII shape before appending the event to the
`Leads` Google Sheet. Names, phone numbers, email addresses, and physical
addresses are rejected.

## Privacy

The AR integration stores no PII from the AR client. `sessionId` is random and
client generated. The Messenger agent may receive a Facebook sender reference
through Messenger, but it must not copy unrelated profile data into the AR
lead payload.
