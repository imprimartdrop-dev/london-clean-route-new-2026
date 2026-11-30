/** Customer auth is deliberately independent of the admin localStorage session.
 * Existing GoodSpotless Supabase project; no secret keys on the browser.
 * Memory-only customer session until secure persistence and recovery are tested.
 */
import { BACKEND_URL, PUBLISHABLE_KEY } from "../admin/admin-api";
export type CustomerSession = { accessToken: string };
export type CustomerBooking = {
  id: string; status: "requested"|"confirmed"|"cancelled";
  payment_setup_status: string; requested_date: string; arrival_window: string;
  duration_minutes: number; frequency: string; quote_total_pence: number;
  enquiries: { reference: string } | null;
};
export async function customerSignIn(email: string, password: string): Promise<CustomerSession> {
  const res = await fetch(BACKEND_URL + "/auth/v1/token?grant_type=password", {
    method: "POST", headers: {apikey:PUBLISHABLE_KEY,"Content-Type":"application/json"},
    body: JSON.stringify({email,password}), cache:"no-store",
  });
  if (!res.ok) throw new Error("signin_failed");
  const data = await res.json();
  if (typeof data.access_token !== "string") throw new Error("signin_failed");
  return {accessToken:data.access_token};
}
export async function customerBookings(session: CustomerSession, signal?: AbortSignal): Promise<CustomerBooking[]> {
  const res = await fetch(BACKEND_URL + "/functions/v1/customer-bookings", {
    headers: {apikey:PUBLISHABLE_KEY, Authorization:"Bearer "+session.accessToken},
    cache:"no-store", signal,
  });
  if (!res.ok) throw new Error(res.status===401||res.status===403?"auth_required":"bookings_failed");
  const data = await res.json();
  if (!Array.isArray(data.bookings)) throw new Error("bookings_failed");
  return data.bookings;
}
export async function customerSignOut(session: CustomerSession): Promise<void> {
  try { await fetch(BACKEND_URL + "/auth/v1/logout?scope=local", {method:"POST",headers:{apikey:PUBLISHABLE_KEY,Authorization:"Bearer "+session.accessToken},cache:"no-store"}); } catch { /* memory session discarded by caller */ }
}
