/**
 * Server-only Stripe sandbox adapter. Not wired to any public endpoint.
 * No live keys, charge requests, or customer data from browser input.
 */
export type SetupInput = { bookingId: string; stripeCustomerId: string; consentVersion: string; attemptId: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createSandboxSetupCheckout(key: string, input: SetupInput, transport: typeof fetch = fetch) {
  if (!/^sk_test_[A-Za-z0-9]+$/.test(key)) throw new Error("sandbox_key_required");
  if (!uuid.test(input.bookingId) || !uuid.test(input.attemptId) || !/^cus_[A-Za-z0-9]+$/.test(input.stripeCustomerId) ||
      !/^[a-zA-Z0-9._-]{1,50}$/.test(input.consentVersion)) throw new Error("invalid_setup_input");
  // Only call after verified customer ownership, explicit off-session consent, and server-side booking validation.
  const body = new URLSearchParams({
    mode: "setup", currency: "gbp", customer: input.stripeCustomerId,
    "payment_method_types[0]": "card",
    success_url: "https://goodspotless.uk/customer-account-preview?checkout=returned",
    cancel_url: "https://goodspotless.uk/customer-account-preview?checkout=cancelled",
    "metadata[booking_id]": input.bookingId,
    "metadata[consent_version]": input.consentVersion,
    "setup_intent_data[metadata][booking_id]": input.bookingId,
    "setup_intent_data[metadata][consent_version]": input.consentVersion,
  });
  const response = await transport("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": "goodspotless-sandbox-setup-" + input.attemptId },
    body,
  });
  if (!response.ok) throw new Error("stripe_setup_failed");
  const result = await response.json();
  if (result.livemode !== false || result.mode !== "setup" || typeof result.id !== "string" ||
      !result.id.startsWith("cs_test_") || typeof result.url !== "string") throw new Error("unexpected_checkout_session");
  const redirect = new URL(result.url);
  if (redirect.protocol !== "https:" || redirect.hostname !== "checkout.stripe.com") throw new Error("unexpected_checkout_url");
  // Redirect is not proof of card setup. Verify signed webhooks and fetch SetupIntent before updating booking status.
  return { sessionId: result.id as string, checkoutUrl: result.url as string, paymentCreated: false as const };
}
