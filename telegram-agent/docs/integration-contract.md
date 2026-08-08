# Telegram customer-channel integration contract

## Scope

`Telegram Sales Agent.json` is the T2 channel core only. It normalizes Telegram
updates, preserves AR referrals, provides a Burmese welcome menu, and routes
text, callbacks, and photos to the constrained Burmese agent. Catalog, cart,
quote, checkout, payment verification, admin approval, and write-back arrive in
T3–T6; this document does not claim those capabilities are live.

## Shared state and sender keys

Telegram reuses the same shop data resources as Messenger:

- Google Sheets: `Inventory`, `Orders`, `Delivery_Fees`, and `Leads`
- n8n Data Tables: `Active_Carts` and `Pending_Order`

Every Telegram sender key is channel-prefixed:

```text
tg:<chatId>
```

For example, Telegram chat `123456789` uses `tg:123456789` for LangChain
memory and for all future cart/order tool inputs. Messenger continues to use
the Facebook PSID convention. The prefix prevents the same numeric-looking
identifier in different channels from colliding.

## AR `/start` referrals

The bot accepts the same Product_ID grammar as Messenger:

```text
product_<PRODUCT_ID>[__s<SESSION_ID>]
browse_<CATEGORY>[__s<SESSION_ID>]
support[__s<SESSION_ID>]
```

The current IDs are:

```text
armchair, dresser, coffee-table, frog-chair, modern-wood-door, modern-door,
bed, bed-minecraft, modern-wardrobe, wooden-wardrobe, table-lamp, tree-lamp
```

Valid product referrals produce the shared agent context line:

```text
AR_REFERRAL: intent=product product_id=<ID> product_name=<BURMESE_NAME> session=<SESSION>
```

Category and support referrals use `intent=browse` and `intent=support`. An
unknown product ID deliberately falls back to `intent=browse` without a
`product_id`, rather than allowing an untrusted ID into later tools.

## Callback contract

Callback data is short ASCII and shared with Messenger postback vocabulary:

| Callback data | Meaning |
| --- | --- |
| `MENU_CATALOG` | Open the catalog menu (T2 routes it to the agent) |
| `INFO_<PRODUCT_ID>` | Request product information (T3) |
| `BUY_<PRODUCT_ID>` | Begin cart flow (T4) |
| `CHECKOUT` | Begin checkout flow (T5) |
| `CTA_HUMAN` | Request a human (T6) |

Telegram limits callback data to 64 bytes. Product IDs are restricted to the
source-of-truth set and the longest current callback is well below that limit.

## Output formatting

The output adapter uses Telegram `parse_mode=HTML`. Burmese text and ordinary
numbers do not need MarkdownV2 escaping, whose punctuation rules are easy to
break. Dynamic agent output is escaped before sending: `&` becomes `&amp;`, `<`
becomes `&lt;`, and `>` becomes `&gt;`. The welcome menu uses the same mode and
passes its inline keyboard as Telegram `reply_markup` JSON.

## Future state handoff

T3–T6 must preserve `tg:<chatId>` as the sender key when calling shared
catalog, cart, quote, checkout, payment, and admin workflows. They must not
write raw Telegram chat IDs into Facebook sender fields or merge channel
sessions by numeric value alone.
