import { useCallback, useEffect, useState } from "react";
import { BACKEND_URL, PUBLISHABLE_KEY, getFreshSession, type AdminSession } from "../../lib/admin/admin-api";

type Booking = {
  id: string; status: string; payment_setup_status: string; requested_date: string;
  duration_minutes: number; quote_total_pence: number; frequency: string;
  enquiries: { reference: string } | null;
};
const money = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
const statusLabel: Record<string, string> = { requested: "Solicitada", confirmed: "Confirmada", cancelled: "Cancelada" };
const paymentLabel: Record<string, string> = { not_started: "Não iniciado", pending: "Pendente", ready: "Cartão cadastrado (não é cobrança)", failed: "Falhou" };

export function OnlineBookingsPanel({ session }: { session: AdminSession }) {
  const [rows, setRows] = useState<Booking[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [refresh, setRefresh] = useState(0);
  const load = useCallback(async (signal: AbortSignal) => {
    setState("loading");
    try {
      const fresh = await getFreshSession(session);
      const query = new URLSearchParams({ select: "id,status,payment_setup_status,requested_date,duration_minutes,quote_total_pence,frequency,enquiries(reference)", order: "created_at.desc", limit: "50" });
      const response = await fetch(BACKEND_URL + "/rest/v1/online_booking_requests?" + query.toString(), {
        headers: { apikey: PUBLISHABLE_KEY, Authorization: "Bearer " + fresh.access_token },
        cache: "no-store", signal,
      });
      if (!response.ok) throw new Error("Online bookings unavailable");
      const result = await response.json() as Booking[];
      if (!Array.isArray(result)) throw new Error("Invalid response");
      if (!signal.aborted) { setRows(result); setState("ready"); }
    } catch {
      if (!signal.aborted) { setRows([]); setState("error"); }
    }
  }, [session]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load, refresh]);
  return <section className="mb-6 rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-emerald-950">Reservas online</h2>
      <button type="button" onClick={() => setRefresh(n=>n+1)} disabled={state==="loading"} className="rounded-xl border border-emerald-300 px-3 py-2 text-sm font-semibold disabled:opacity-50">Atualizar</button>
    </div>
    <p className="mt-2 text-sm text-slate-600">Mesmo banco e login administrativo do GoodSpotless. Consulta somente leitura. Uma reserva solicitada não é uma confirmação ou pagamento.</p>
    {state==="loading" && <p role="status" className="mt-4 text-sm">Carregando reservas…</p>}
    {state==="error" && <p role="alert" className="mt-4 text-sm text-red-700">Não foi possível consultar as reservas. Verifique a sessão e tente atualizar.</p>}
    {state==="ready" && rows.length===0 && <p className="mt-4 text-sm">Nenhuma reserva online registrada.</p>}
    {state==="ready" && rows.map(row=><article key={row.id} className="mt-3 rounded-xl border p-3 text-sm space-y-1">
      <div className="flex justify-between gap-2"><strong>{row.enquiries?.reference || row.id.slice(0,8)}</strong><span>{statusLabel[row.status]||row.status}</span></div>
      <div>{row.requested_date} · {row.duration_minutes/60}h · {money(row.quote_total_pence)} (estimativa)</div>
      <div>{row.frequency} · {paymentLabel[row.payment_setup_status]||row.payment_setup_status}</div>
    </article>)}
  </section>;
}
