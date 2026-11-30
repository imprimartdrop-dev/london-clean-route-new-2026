import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "../lib/i18n";
import { isValidUkPostcode, normalisePostcode } from "../lib/quote";

export const Route = createFileRoute("/booking-preview")({
  head: () => ({ meta: [{ title: "GoodSpotless | Booking prototype" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: BookingPreview,
});

const RATE_PENCE = 1990;
const MIN_HOURS = 3;
const ONE_OFF_PENCE = 2250; // Proposed only; not a live tariff.
const SUPPLIES_PENCE = 600; // Proposed only; not a live tariff.
const EXTRAS = [
  { id: "ironing", en: "Ironing", pt: "Passar roupa", icon: "👕", minutes: 30 },
  { id: "laundry", en: "Laundry", pt: "Lavanderia", icon: "🧺", minutes: 30 },
  { id: "windows", en: "Inside windows", pt: "Janelas internas", icon: "🪟", minutes: 30 },
  { id: "fridge", en: "Inside fridge", pt: "Interior da geladeira", icon: "🧊", minutes: 30 },
  { id: "oven", en: "Inside oven", pt: "Interior do forno", icon: "🍳", minutes: 60 },
] as const;
const gbp = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);

function BookingPreview() {
  const { lang } = useI18n();
  const tr = (en: string, pt: string) => lang === "en" ? en : pt;
  const [step, setStep] = useState(0);
  const [postcode, setPostcode] = useState("");
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [selectedHours, setSelectedHours] = useState<number | null>(null);
  const [extras, setExtras] = useState<string[]>([]);
  const [marketing, setMarketing] = useState(false);
  // Provisional estimate for this prototype, not Housekeep's internal formula.
  const recommended = Math.max(MIN_HOURS, Math.ceil((90 + bedrooms * 30 + bathrooms * 30 + EXTRAS.filter(e=>extras.includes(e.id)).reduce((sum,e)=>sum+e.minutes,0))/30)/2);
  const hours = selectedHours ?? Math.min(8, recommended);
  const toggleExtra = (id:string) => {setExtras(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);setSelectedHours(null);};
  const [frequency, setFrequency] = useState("weekly");
  const [supplies, setSupplies] = useState(false);
  const rate = frequency === "once" ? ONE_OFF_PENCE : RATE_PENCE;
  const subtotal = Math.round(hours * rate);
  const total = subtotal + (supplies ? SUPPLIES_PENCE : 0);
  const [access, setAccess] = useState("someone");
  const [date, setDate] = useState("");
  const [window, setWindow] = useState("flexible");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("London");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [accountTab, setAccountTab] = useState<"overview"|"schedule"|"help">("overview");
  const [cancelled, setCancelled] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newWindow, setNewWindow] = useState("flexible");
  const labels = [tr("Quote","Orçamento"),tr("Time","Horário"),tr("Address","Endereço"),tr("Payment","Pagamento")];
  const frequencies = [["multiple",tr("More than once a week","Mais de uma vez por semana")],["weekly",tr("Every week","Toda semana")],["fortnightly",tr("Every two weeks","A cada duas semanas")],["once",tr("One-off","Uma vez")]];
  const accessOptions = [["someone",tr("Someone at home","Alguém em casa")],["keys",tr("Spare keys","Chaves reservas")],["concierge",tr("Concierge","Porteiro")],["lockbox",tr("Key safe","Cofre de chaves")]];
  const windows = [["flexible",tr("Daytime · 09:00–17:00","Diurno · 09:00–17:00")],["morning","09:00–12:00"],["afternoon","12:00–17:00"]];
  const input = "lcr-field w-full";
  const next = () => {
    setError("");
    if (step === 0 && !isValidUkPostcode(postcode)) { setError(tr("Enter a valid UK postcode.","Informe um postcode válido do Reino Unido.")); return; }
    if (step === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError(tr("Enter a valid example email.","Informe um e-mail fictício válido.")); return; }
    if (step === 0 && recommended > 8) { setError(tr("This configuration needs a tailored quote.","Esta configuração precisa de orçamento personalizado.")); return; }
    if (step === 1 && (!date || date < todayLocal)) { setError(tr("Choose a preferred date.","Escolha uma data preferida.")); return; }
    if (step === 2 && (!name.trim() || !phone.trim() || !address.trim() || !city.trim())) { setError(tr("Complete the required contact and address fields.","Preencha os dados obrigatórios.")); return; }
    if (step === 3) { setNewDate(date); setNewWindow(window); setDone(true); return; }
    setStep(s => s + 1);
  };
  const today = new Date();
  const todayLocal = [today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
  const choice = (options: string[][], value: string, setValue: (v:string)=>void) => <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{options.map(([id,label])=><button type="button" key={id} aria-pressed={value===id} className={"rounded-lg border px-4 py-4 text-left font-semibold "+(value===id?"border-[#234a3d] bg-[#e4eee6]":"border-[#d4ddd5] bg-white")} onClick={()=>setValue(id)}>{label}</button>)}</div>;
  const counter = (label: string, value: number, setValue: (n:number)=>void,min:number,max:number) => <div className="flex items-center justify-between gap-2"><span>{label}</span><div className="flex items-center gap-3"><button type="button" aria-label={tr("Decrease ","Diminuir ")+label} disabled={value<=min} className="border rounded-md p-3 disabled:opacity-40" onClick={()=>setValue(Math.max(min,value-1))}>−</button><span className="w-6 text-center" aria-live="polite">{value}</span><button type="button" aria-label={tr("Increase ","Aumentar ")+label} disabled={value>=max} className="border rounded-md p-3 disabled:opacity-40" onClick={()=>setValue(Math.min(max,value+1))}>+</button></div></div>;
  return <section className="container-page max-w-3xl py-10">
    <p className="eyebrow">{tr("Booking prototype · not live","Protótipo de reserva · não publicado")}</p>
    <h1 className="text-3xl md:text-5xl my-4">{tr("Book your regular cleaning","Agende sua limpeza regular")}</h1>
    <p className="rounded-lg bg-[#f4f1df] p-4 text-sm mb-6">{tr("Demonstration only. Use fictional details. Nothing is sent, stored, booked or charged. No real availability or payments are represented.","Apenas demonstração. Use dados fictícios. Nada é enviado, armazenado, reservado ou cobrado. Não representa disponibilidade ou pagamentos reais.")}</p>
    <nav aria-label={tr("Booking steps","Etapas da reserva")} className="grid grid-cols-4 text-center text-xs sm:text-sm gap-1">{labels.map((label,i)=><span key={label} aria-current={step===i?"step":undefined} className={"border-b-4 pb-3 "+(i<=step?"border-[#234a3d] text-[#234a3d] font-semibold":"border-[#dce5dd] text-muted-foreground")}>{i+1}. {label}</span>)}</nav>
    <div className="my-5 rounded-xl border border-[#dce5dd] bg-white p-4 flex justify-between items-center gap-4"><span className="text-sm">{tr("Illustrative price per visit","Preço ilustrativo por visita")}</span><strong className="text-2xl">{gbp(total)}</strong></div>
    {done?<div className="space-y-5">
      <div role="status" className="rounded-xl bg-[#e4eee6] p-5"><h2 className="text-2xl">{tr("My account — preview","Minha conta — demonstração")}</h2><p className="mt-2 text-sm">{tr("Your checkout preview is complete. No booking, email or payment was created.","Sua demonstração de checkout foi concluída. Nenhuma reserva, e-mail ou cobrança foi criada.")}</p></div>
      <nav aria-label={tr("Customer account","Conta do cliente")} className="grid grid-cols-3 gap-2">{([["overview",tr("My clean","Minha limpeza")],["schedule",tr("Manage","Gerenciar")],["help",tr("Help","Ajuda")]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={accountTab===id} className={"rounded-lg border p-3 text-sm font-semibold "+(accountTab===id?"bg-[#e4eee6] border-[#234a3d]":"bg-white border-[#d4ddd5]")} onClick={()=>{setAccountTab(id);setCancelConfirm(false);}}>{label}</button>)}</nav>
      {accountTab==="overview"&&<div className="rounded-xl border bg-white p-5 space-y-4">
        <div className="flex justify-between items-center gap-2"><h3 className="text-xl font-semibold">{tr("Your next clean","Sua próxima limpeza")}</h3><span className="text-sm">{cancelled?tr("Cancelled in preview","Cancelada na prévia"):tr("Sample — not confirmed","Simulação — não confirmada")}</span></div>
        <dl className="space-y-2 text-sm"><div>{tr("Date","Data")}: {date}</div><div>{tr("Arrival window","Chegada")}: {windows.find(w=>w[0]===window)?.[1]}</div><div>{tr("Duration","Duração")}: {hours}h</div><div>{tr("Frequency","Frequência")}: {frequencies.find(f=>f[0]===frequency)?.[1]}</div><div>{tr("Estimated total per visit","Total estimado por visita")}: <strong>{gbp(total)}</strong></div></dl>
        <p className="text-sm">{tr("Cleaner assignment, actual availability, confirmation and receipts will appear here once the live service is connected.","A atribuição do profissional, disponibilidade real, confirmação e recibos aparecerão aqui após conectar o serviço real.")}</p>
        <button type="button" className="lcr-button" onClick={()=>setAccountTab("schedule")}>{tr("Manage this clean","Gerenciar esta limpeza")}</button>
      </div>}
      {accountTab==="schedule"&&<div className="rounded-xl border bg-white p-5 space-y-4">
        <h3 className="text-xl font-semibold">{tr("Manage your cleaning","Gerencie sua limpeza")}</h3>
        {cancelled?<p>{tr("This sample booking is cancelled.","Esta reserva de demonstração foi cancelada.")}</p>:<>
          <label className="block">{tr("New preferred date","Nova data preferida")}<input type="date" min={todayLocal} className={input} value={newDate} onChange={e=>setNewDate(e.target.value)}/></label>
          {choice(windows,newWindow,setNewWindow)}
          <button type="button" className="lcr-button" disabled={!newDate||newDate<todayLocal} onClick={()=>{setDate(newDate);setWindow(newWindow);setAccountTab("overview");}}>{tr("Preview reschedule","Simular reagendamento")}</button>
          <div className="border-t pt-4">{cancelConfirm?<><p className="mb-3">{tr("Cancel this sample cleaning? No actual booking is affected.","Cancelar esta limpeza de demonstração? Nenhuma reserva real será afetada.")}</p><button type="button" className="underline mr-4" onClick={()=>{setCancelled(true);setCancelConfirm(false);setAccountTab("overview");}}>{tr("Confirm sample cancellation","Confirmar cancelamento simulado")}</button><button type="button" className="underline" onClick={()=>setCancelConfirm(false)}>{tr("Keep","Manter")}</button></>:<button type="button" className="underline text-red-700" onClick={()=>setCancelConfirm(true)}>{tr("Cancel sample cleaning","Cancelar limpeza de demonstração")}</button>}</div>
        </>}
      </div>}
      {accountTab==="help"&&<div className="rounded-xl border bg-white p-5 space-y-4"><h3 className="text-xl font-semibold">{tr("Help & communication","Ajuda e comunicação")}</h3><p>{tr("In the live account, customers will receive booking updates by email and can contact support using the internal help centre. Messaging is not connected in this prototype.","Na conta real, os clientes receberão atualizações por e-mail e poderão usar a central interna de ajuda. As mensagens não estão conectadas neste protótipo.")}</p><p className="text-sm">{tr("No messages have been sent.","Nenhuma mensagem foi enviada.")}</p></div>}
      <button type="button" className="lcr-button-back" onClick={()=>{setDone(false);setStep(0);setCancelled(false);setAccountTab("overview");}}>{tr("Start another preview","Iniciar outra demonstração")}</button>
    </div>:<div className="space-y-6">
      {step===0&&<>
        <h2 className="text-2xl">{tr("Customise your clean","Personalize sua limpeza")}</h2>
        <label className="block">{tr("Your postcode","Seu postcode")}<input className={input} value={postcode} onChange={e=>setPostcode(e.target.value)} onBlur={()=>setPostcode(normalisePostcode(postcode))} placeholder="SW1A 1AA"/></label>
        {counter(tr("Bedrooms","Quartos"),bedrooms,n=>{setBedrooms(n);setSelectedHours(null);},0,10)}
        {counter(tr("Bathrooms","Banheiros"),bathrooms,n=>{setBathrooms(n);setSelectedHours(null);},0,10)}
        <p className="text-sm text-muted-foreground">{tr("Your standard clean also includes the kitchen, living room and common areas.","A limpeza padrão também inclui cozinha, sala e áreas comuns.")}</p>
        <fieldset className="space-y-3"><legend className="font-semibold">{tr("Optional extra tasks","Tarefas extras opcionais")}</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{EXTRAS.map(e=><button key={e.id} type="button" aria-pressed={extras.includes(e.id)} className={"rounded-lg border p-4 text-center font-semibold "+(extras.includes(e.id)?"border-[#234a3d] bg-[#e4eee6]":"border-[#d4ddd5] bg-white")} onClick={()=>toggleExtra(e.id)}><span className="block text-3xl mb-2" aria-hidden="true">{e.icon}</span>{lang==="en"?e.en:e.pt}</button>)}</div>
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">{tr("How long?","Quantas horas?")}</legend>
          <p>{tr("Suggested duration:","Duração sugerida:")} <strong>{recommended}h</strong></p>
          <p className="text-sm text-muted-foreground">{tr("Provisional estimate based on rooms and extras, not a guaranteed duration. Minimum 3 hours.","Estimativa provisória baseada nos cômodos e extras, não uma duração garantida. Mínimo de 3 horas.")}</p>
          <div className="grid grid-cols-3 gap-2">{Array.from({length:11},(_,i)=>3+i/2).map(h=><button type="button" key={h} aria-pressed={hours===h} onClick={()=>setSelectedHours(h)} className={"border rounded-lg py-4 font-semibold "+(hours===h?"bg-[#e4eee6] border-[#234a3d]":"bg-white border-[#d4ddd5]")}>{h.toFixed(1)}h</button>)}</div>
          {recommended>8&&<p role="status" className="text-sm">{tr("For larger properties, request a tailored quote.","Para imóveis maiores, solicite orçamento personalizado.")}</p>}
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">{tr("Cleaning products","Produtos de limpeza")}</legend>
          {choice([["bring",tr("Bring products (+£6, proposed)","Trazer produtos (+£6, proposta)")],["own",tr("I will provide products","Eu fornecerei os produtos")]],supplies?"bring":"own",v=>setSupplies(v==="bring"))}
          <p className="text-sm text-muted-foreground">{tr("Equipment requirements will be confirmed before booking.","Os equipamentos necessários serão confirmados antes da reserva.")}</p>
        </fieldset>
        <fieldset className="space-y-3"><legend className="font-semibold">{tr("How often?","Com que frequência?")}</legend>
          <div className={"rounded-xl border p-5 space-y-3 "+(frequency!=="once"?"border-[#234a3d] bg-[#e4eee6]":"border-[#d4ddd5] bg-white")}><div className="flex justify-between gap-2 font-semibold"><span>{tr("Recurring cleaning","Limpeza recorrente")}</span><span>{gbp(Math.round(hours*RATE_PENCE)+(supplies?SUPPLIES_PENCE:0))}</span></div><p className="text-sm">{tr("Regular visits to keep your home clean. Scheduling and cancellation terms to be confirmed.","Visitas regulares para manter a casa limpa. Agenda e condições de cancelamento a confirmar.")}</p>{choice(frequencies.filter(f=>f[0]!=="once"),frequency,setFrequency)}</div>
          <div className={"rounded-xl border p-5 "+(frequency==="once"?"border-[#234a3d] bg-[#e4eee6]":"border-[#d4ddd5] bg-white")}><button type="button" aria-pressed={frequency==="once"} onClick={()=>setFrequency("once")} className="w-full text-left"><span className="flex justify-between gap-2 font-semibold"><span>{tr("One-off cleaning","Limpeza avulsa")}</span><span>{gbp(Math.round(hours*ONE_OFF_PENCE)+(supplies?SUPPLIES_PENCE:0))}</span></span><span className="block mt-3 text-sm">{tr("A single visit when you need it. Proposed tariff.","Uma visita quando precisar. Tarifa proposta.")}</span></button></div>
        </fieldset>
        <label className="block">{tr("Email","E-mail")}<input type="email" className={input} placeholder="example@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label className="flex items-center gap-3"><input type="checkbox" checked={marketing} onChange={e=>setMarketing(e.target.checked)}/>{tr("Send me updates and special offers (optional)","Enviar novidades e ofertas (opcional)")}</label>
        <a className="underline" href="/#quote">{tr("Need deep, end of tenancy or office cleaning? Request a tailored quote.","Precisa de limpeza pesada, fim de contrato ou escritório? Solicite orçamento personalizado.")}</a>
      </>}
      {step===1&&<>
        <h2 className="text-2xl">{tr("How will your cleaner access the property?","Como o profissional terá acesso ao imóvel?")}</h2>{choice(accessOptions,access,setAccess)}
        <label className="block">{tr("Preferred date","Data preferida")}<input type="date" min={todayLocal} className={input} value={date} onChange={e=>setDate(e.target.value)}/></label>
        <h3 className="font-semibold">{tr("Preferred arrival window","Horário preferido de chegada")}</h3>{choice(windows,window,setWindow)}
        <p className="text-sm text-muted-foreground">{tr("Illustrative preferences only — not live availability.","Apenas preferências ilustrativas — não representam disponibilidade real.")}</p>
      </>}
      {step===2&&<>
        <h2 className="text-2xl">{tr("Contact and property details","Contato e endereço")}</h2>
        <label className="block">{tr("Full name","Nome completo")}<input className={input} value={name} onChange={e=>setName(e.target.value)}/></label>
        <label className="block">{tr("Phone","Telefone")}<input type="tel" className={input} value={phone} onChange={e=>setPhone(e.target.value)}/></label>
        <p className="text-sm">{tr("Email","E-mail")}: {email}</p>
        <label className="block">{tr("Address line 1","Endereço linha 1")}<input className={input} value={address} onChange={e=>setAddress(e.target.value)}/></label>
        <label className="block">{tr("Address line 2 (optional)","Endereço linha 2 (opcional)")}<input className={input} value={address2} onChange={e=>setAddress2(e.target.value)}/></label>
        <label className="block">{tr("City","Cidade")}<input className={input} value={city} onChange={e=>setCity(e.target.value)}/></label><p>{tr("Postcode","Código postal")}: {postcode}</p>
      </>}
      {step===3&&<>
        <h2 className="text-2xl">{tr("Booking summary","Resumo da reserva")}</h2>
        <dl className="space-y-3 rounded-xl border p-5"><div className="flex justify-between"><dt>{tr("First clean","Primeira limpeza")}</dt><dd>{date}</dd></div><div className="flex justify-between"><dt>{tr("Arrival","Chegada")}</dt><dd>{windows.find(w=>w[0]===window)?.[1]}</dd></div><div className="flex justify-between"><dt>{tr("Frequency","Frequência")}</dt><dd>{frequencies.find(f=>f[0]===frequency)?.[1]}</dd></div><div className="flex justify-between"><dt>{hours} × {gbp(rate)}</dt><dd>{gbp(subtotal)}</dd></div><div className="flex justify-between"><dt>{tr("Cleaning products","Produtos de limpeza")}</dt><dd>{supplies?gbp(SUPPLIES_PENCE):tr("Customer supplies","Do cliente")}</dd></div><div><dt>{tr("Extra tasks","Tarefas extras")}</dt><dd>{EXTRAS.filter(e=>extras.includes(e.id)).map(e=>lang==="en"?e.en:e.pt).join(", ")||tr("None","Nenhuma")}</dd></div><div className="border-t pt-3 flex justify-between font-semibold"><dt>{tr("Estimated total per visit","Total estimado por visita")}</dt><dd>{gbp(total)}</dd></div></dl>
        <div className="rounded-lg border p-4"><h3 className="font-semibold">{tr("Secure payment — planned Stripe integration","Pagamento seguro — integração Stripe planejada")}</h3><p className="text-sm mt-2">{tr("Card and supported wallets will be handled by Stripe after business verification and approved terms. No card fields are collected in this prototype.","Cartão e carteiras compatíveis serão processados pela Stripe após verificação e aprovação dos termos. Nenhum dado de cartão é coletado neste protótipo.")}</p></div>
      </>}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-3 justify-between"><button type="button" disabled={step===0} className="lcr-button-back disabled:opacity-40" onClick={()=>{setError("");setStep(s=>s-1);}}>{tr("Back","Voltar")}</button><button type="button" className="lcr-button" onClick={next}>{step===3?tr("Finish preview","Concluir demonstração"):tr("Continue","Continuar")}</button></div>
    </div>}
    <p className="mt-10 border-t pt-5 text-sm text-muted-foreground">{tr("Independent booking preview. No real customer data or payments are stored.","Prévia independente de reservas. Nenhum dado real de cliente ou pagamento é armazenado.")}</p>
  </section>;
}
