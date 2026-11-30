# GoodSpotless booking lifecycle — implementation contract (draft)

The existing homepage, quote wizard, WhatsApp, integrations, and Google Ads configuration on main remain unchanged. The new booking funnel does not feature WhatsApp. The branch prototype is noindex and must not generate real leads, emails or charges.

## Live architecture to implement and test

- Server-authoritative quotes in GBP integer pence; version service rates, extras, taxes where applicable, duration, and cancellation terms. Never trust browser totals. Regular and one-off prices in the prototype are illustrative until approved.
- Real appointment availability, London time zone, cleaner allocation, conflicts, and atomic slot holds; expire unused holds.
- Customer authentication with verified email, secure sessions, account-scoped access. Never publish addresses or key instructions; no access codes in notification emails or analytics.
- Stripe hosted Checkout in setup mode or a SetupIntent for regular cleaning (save payment method with explicit permission, no charge at setup); pay for a particular completed visit only after agreed conditions, using a server-side PaymentIntent and handling any authentication required. Upfront payment for other services is a proposed policy, not yet approved. Use sandbox before live. No raw card data in app, Supabase, or logs.
- Server-side verified Stripe webhooks; unique event IDs, retries, reconciliation and idempotency for each visit/charge. The client redirect is not proof of payment or successful card setup.
- Supabase booking, visits, payment references, status history and transactional notification outbox; enforce RLS by customer and staff role. Use privileged writes only through authenticated server functions. No live database modifications in this branch.
- Resend (proposed) with verified sender domain, signed delivery webhooks and deduplicated transactional emails; no marketing emails without opt-in. Do not send emails from demo.
- Internal customer support and admin notifications via Telegram using only minimal reference/status; protected admin portal for personal details.

## Status model

Separate booking status (draft, awaiting_payment_method, requested, confirmed, cancelled), visit status (scheduled, assigned, in_progress, completed, cancelled) and payment status (not_due, pending, succeeded, failed, action_required, refunded). Rescheduling requires fresh availability and audit history. Recurring bookings create separate visits, each with its own status/payment. Confirmation requires accepted booking and real capacity, not merely checkout return.

## Transactional email triggers

| Event | English subject | Portuguese subject |
| --- | --- | --- |
| booking requested | We received your cleaning request | Recebemos seu pedido de limpeza |
| booking confirmed | Your cleaning is confirmed | Sua limpeza está confirmada |
| cleaner assigned | Meet your cleaner | Conheça seu profissional |
| visit reminder | Your cleaning is tomorrow | Sua limpeza é amanhã |
| reschedule confirmed | Your cleaning date has changed | Sua limpeza foi reagendada |
| cancellation confirmed | Your cleaning has been cancelled | Sua limpeza foi cancelada |
| visit completed | Your cleaning is complete | Sua limpeza foi concluída |
| payment succeeded | Your cleaning payment receipt | Recibo de pagamento da limpeza |
| payment action needed | Please update your payment details | Atualize seus dados de pagamento |
| review requested | How was your cleaning? | Como foi sua limpeza? |

Emails contain relevant booking reference, date and arrival window, agreed price, next steps and a secure account link. A paid receipt is issued only after payment succeeds. Actual sending, templates, sender domain and account authentication still need implementation.

## Acquisition and measurement — reusable Premium 360

Each public service/area page must provide distinct useful content, accurate service coverage, canonical metadata and internal links. Link to the booking flow with service context, not duplicated forms or thin doorway pages. Add approved public pages to sitemap; exclude checkout, account, admin and previews. Preserve the existing paid landing page until the new flow is proven.

Track consent-aware, non-PII events: quote_start, quote_step_complete, checkout_start (diagnostic), booking_confirmed (server-confirmed acquisition), visit_completed, payment_succeeded (actual revenue), cancelled/refunded. Use a unique event/booking/visit reference to deduplicate, and keep advertising conversion goals separate from diagnostics. Capture permitted source/medium/campaign and click IDs only according to consent and privacy requirements. No demo actions count as conversions. Existing Google Ads account and campaigns are not changed here.

Compare organic and paid acquisition by service, landing page, confirmed bookings, paid visits, cost per acquired customer, revenue and contribution margin. Replicate modules across businesses with separate brand, database, pricing, payment and advertising configuration.

## Release gates

1. Compile/typecheck and test prototype on a nonproduction preview.
2. Approve rates, coverage, availability, cancellation, privacy and payment terms.
3. Implement/test auth, database access control, booking conflicts, Stripe test mode and email sandbox.
4. Test server-side confirmation, duplicate webhooks, failures, cancellations, refunds, and no false conversions.
5. Build public SEO pages and verify rendered HTML, sitemap, canonical tags and indexability.
6. Approve deployment, configure Cloudflare secrets, validate end-to-end; mirror from GitHub without generating code in Lovable.
