import { describe, expect, it, vi } from "vitest";
import { createSandboxSetupCheckout } from "../../supabase/functions/_shared/stripe-sandbox";
import { bookingNotice } from "../../supabase/functions/_shared/booking-notices";
const input={bookingId:"11111111-1111-4111-8111-111111111111",attemptId:"22222222-2222-4222-8222-222222222222",stripeCustomerId:"cus_demo",consentVersion:"v1"};
describe("GoodSpotless checkout sandbox",()=>{
  it("refuses live credentials before any request",async()=>{
    const transport=vi.fn();
    await expect(createSandboxSetupCheckout("sk_live_dummy",input,transport)).rejects.toThrow("sandbox_key_required");
    expect(transport).not.toHaveBeenCalled();
  });
  it("uses card setup rather than charging",async()=>{
    const transport=vi.fn(async (_url:RequestInfo|URL,_init?:RequestInit)=>new Response(JSON.stringify({id:"cs_test_demo",mode:"setup",livemode:false,url:"https://checkout.stripe.com/c/pay/cs_test_demo"}),{status:200}));
    const r=await createSandboxSetupCheckout("sk_test_dummy",input,transport);
    expect(r.paymentCreated).toBe(false);
    const body=transport.mock.calls[0]?.[1]?.body as URLSearchParams;
    expect(body.get("mode")).toBe("setup");
    expect(body.has("line_items[0][price]")).toBe(false);
    expect(body.get("metadata[booking_id]")).toBe(input.bookingId);
  });
  it("rejects unexpected live responses",async()=>{
    const transport=vi.fn(async()=>new Response(JSON.stringify({id:"cs_live_demo",mode:"setup",livemode:true,url:"https://checkout.stripe.com/c/pay/cs_live_demo"}),{status:200}));
    await expect(createSandboxSetupCheckout("sk_test_dummy",input,transport)).rejects.toThrow("unexpected_checkout_session");
  });
});
describe("transactional booking notices",()=>{
  const data={reference:"LCR-0001",eventId:"event-1",date:"2026-12-03",totalPence:5970,locale:"en" as const};
  it("distinguishes a request from a payment",()=>{
    expect(bookingNotice("requested",data).text).toContain("No payment has been collected");
    expect(bookingNotice("paid",data).text).toContain("Your payment has been received");
  });
  it("uses stable event-specific idempotency keys",()=>{
    expect(bookingNotice("requested",data).idempotencyKey).toBe(bookingNotice("requested",data).idempotencyKey);
    expect(bookingNotice("requested",data).idempotencyKey).not.toBe(bookingNotice("paid",data).idempotencyKey);
  });
});
