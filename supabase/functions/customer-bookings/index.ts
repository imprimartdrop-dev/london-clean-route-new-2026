// GOODSPOTLESS: read-only customer API. No booking mutations, email or payments.
const url = Deno.env.get("SUPABASE_URL") ?? "";
const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const origins = new Set(["https://goodspotless.uk", "https://www.goodspotless.uk"]);
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = {
    "Content-Type": "application/json", "Cache-Control": "no-store",
    "Vary": "Origin", "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  };
  if (origin && origins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (origin && !origins.has(origin)) return reply(403, { error: "origin_not_allowed" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "GET") return reply(405, { error: "method_not_allowed" });
  const bearer = req.headers.get("Authorization") ?? "";
  if (!/^Bearer [^ ]+$/.test(bearer)) return reply(401, { error: "authentication_required" });
  if (!url || !anon || !service) return reply(503, { error: "unavailable" });
  try {
    // Validate with Auth server rather than trusting decoded JWT claims.
    const auth = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: bearer } });
    if (!auth.ok) return reply(401, { error: "authentication_required" });
    const user = await auth.json();
    if (typeof user.id !== "string" || !/^[0-9a-f-]{36}$/i.test(user.id) ||
        !user.email_confirmed_at || user.is_anonymous === true) return reply(403, { error: "verified_email_required" });
    // Service role is confined to server; explicitly filter by authenticated user.
    // Never accept a user id, table name or projection from the caller.
    const query = new URLSearchParams({
      select: "id,status,payment_setup_status,requested_date,arrival_window,duration_minutes,frequency,quote_total_pence,created_at,enquiries(reference)",
      customer_user_id: "eq." + user.id, order: "created_at.desc", limit: "50",
    });
    const result = await fetch(url + "/rest/v1/online_booking_requests?" + query.toString(), {
      headers: { apikey: service, Authorization: "Bearer " + service },
    });
    if (!result.ok) return reply(503, { error: "unavailable" });
    const rows = await result.json();
    if (!Array.isArray(rows)) return reply(503, { error: "unavailable" });
    // Do not return addresses, staff costs, Stripe identifiers, contact data or internal notes.
    return reply(200, { bookings: rows });
  } catch {
    return reply(503, { error: "unavailable" });
  }
});
