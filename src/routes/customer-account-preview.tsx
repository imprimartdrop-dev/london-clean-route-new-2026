import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useI18n } from "../lib/i18n";
import { customerSignIn, customerSignOut, customerBookings, type CustomerSession, type CustomerBooking } from "../lib/backend/customer-booking-api";

export const Route = createFileRoute("/customer-account-preview")({
  head: () => ({meta:[{title:"GoodSpotless | Customer account preview"},{name:"robots",content:"noindex, nofollow"}]}),
  component: CustomerAccount,
});
const currency = (pence:number) => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(pence/100);

function CustomerAccount() {
  const {lang}=useI18n();
  const tr=(en:string,pt:string)=>lang==="en"?en:pt;
  const [session,setSession]=useState<CustomerSession|null>(null);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [rows,setRows]=useState<CustomerBooking[]|null>(null);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    if(!session)return;
    const controller=new AbortController();
    setRows(null);
    setError("");
    void customerBookings(session,controller.signal).then(result=>{
      if(!controller.signal.aborted)setRows(result);
    }).catch((e:unknown)=>{
      if(controller.signal.aborted)return;
      if(e instanceof Error&&e.message==="auth_required"){
        setSession(null);setRows(null);setError("auth_required");
      }else setError("bookings_failed");
    });
    return ()=>controller.abort();
  },[session,revision]);
  const login=async(e:FormEvent)=>{
    e.preventDefault();if(busy)return;
    setBusy(true);setError("");
    try{const next=await customerSignIn(email.trim(),password);setSession(next);}
    catch{setError("signin_failed");}
    finally{setPassword("");setBusy(false);}
  };
  const logout=()=>{
    const old=session;setSession(null);setRows(null);setEmail("");setError("");
    if(old)void customerSignOut(old);
  };
  const status=(s:CustomerBooking["status"])=>({requested:tr("Requested, not confirmed","Solicitada, não confirmada"),confirmed:tr("Confirmed","Confirmada"),cancelled:tr("Cancelled","Cancelada")}[s]||s);
  return <section className="container-page max-w-3xl py-12 space-y-6">
    <p className="eyebrow">{tr("Customer account · restricted preview","Área do cliente · prévia restrita")}</p>
    <h1 className="text-3xl md:text-5xl">{tr("My account","Minha conta")}</h1>
    <p className="text-sm rounded-lg bg-[#f4f1df] p-4">{tr("Testing only. Use an approved, non-admin test account with verified email. New account registration, real bookings and payments are not available here. This session ends on refresh.","Apenas testes. Use uma conta de teste autorizada, sem privilégios administrativos e com e-mail verificado. Cadastro, reservas reais e pagamentos ainda não estão disponíveis. A sessão termina ao recarregar.")}</p>
    {!session?<form onSubmit={login} className="space-y-4 rounded-xl border p-5">
      <label className="block">{tr("Email","E-mail")}<input className="lcr-field w-full" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label className="block">{tr("Password","Senha")}<input className="lcr-field w-full" type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <button className="lcr-button" disabled={busy} type="submit">{busy?tr("Signing in…","Entrando…"):tr("Sign in","Entrar")}</button>
    </form>:<>
      <div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-semibold">{tr("Your bookings","Suas reservas")}</h2><div className="flex gap-3"><button type="button" className="underline" onClick={()=>setRevision(n=>n+1)}>{tr("Refresh","Atualizar")}</button><button type="button" className="underline" onClick={logout}>{tr("Sign out","Sair")}</button></div></div>
      {rows===null&&!error&&<p role="status">{tr("Loading…","Carregando…")}</p>}
      {rows?.length===0&&<p>{tr("No bookings in your account.","Nenhuma reserva na sua conta.")}</p>}
      {rows?.map(row=><article key={row.id} className="rounded-xl border p-5 bg-white space-y-2">
        <h3 className="font-semibold">{row.enquiries?.reference||row.id.slice(0,8)}</h3><p>{status(row.status)}</p>
        <p>{row.requested_date} · {row.duration_minutes/60}h</p><p>{tr("Estimated price per visit","Estimativa por visita")}: {currency(row.quote_total_pence)}</p>
        <p className="text-sm">{tr("Card setup status is not proof of payment.","O cadastro do cartão não comprova pagamento.")}</p>
      </article>)}
    </>}
    {error&&<p role="alert" className="text-red-700">{error==="auth_required"?tr("Verified email and a valid session are required.","É necessário e-mail verificado e sessão válida."):error==="signin_failed"?tr("Could not sign in. Check your test account.","Não foi possível entrar. Confira sua conta de teste."):tr("Could not load your bookings. Try again.","Não foi possível consultar suas reservas. Tente novamente.")}</p>}
  </section>;
}
