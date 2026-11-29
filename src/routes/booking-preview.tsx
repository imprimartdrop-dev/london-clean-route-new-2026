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
const gbp = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);

function BookingPreview() {
  const { lang } = useI18n();
  const tr = (en: string, pt: string) => lang === "en" ? en : pt;
  const [step, setStep] = useState(0);
  const [postcode, setPostcode] = useState("");
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(1);
  const [hours, setHours] = useState(MIN_HOURS);
  const [frequency, setFrequency] = useState("weekly");
  const [supplies, setSupplies] = useState(false);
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
  const labels = [tr("Quote","Orçamento"),tr("Time","Horário"),tr("Address","Endereço"),tr("Payment","Pagamento")];
  const frequencies = [["weekly",tr("Every week","Toda semana")],["fortnightly",tr("Every two weeks","A cada duas semanas")],["once",tr("One-off","Uma vez")]];
  const accessOptions = [["someone",tr("Someone at home","Alguém em casa")],["keys",tr("Spare keys","Chaves reservas")],["concierge",tr("Concierge","Porteiro")],["lockbox",tr("Key safe","Cofre de chaves")]];
  const windows = [["flexible",tr("Daytime · 09:00–17:00","Diurno · 09:00–17:00")],["morning","09:00–12:00"],["afternoon","12:00–17:00"]];
  const input = "lcr-field w-full";
  const next = () => {
    setError("");
    if (step === 0 && !isValidUkPostcode(postcode)) { setError(tr("Enter a valid UK postcode.","Informe um postcode válido do Reino Unido.")); return; }
    if (step === 1 && !date) { setError(tr("Choose a preferred date.","Escolha uma data preferida.")); return; }
    if (step === 2 && (!name.trim() || !phone.trim() || !address.trim() || !city.trim())) { setError(tr("Complete the required contact and address fields.","Preencha os dados obrigatórios.")); return; }
    if (step === 3) { setDone(true); return; }
    setStep(s => s + 1);
  };
  const today = new Date();
  const todayLocal = [today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
  const choice = (options: string[][], value: string, setValue: (v:string)=>void) => <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{options.map(([id,label])=><button type="button" key={id} aria-pressed={value===id} className={"rounded-lg border px-4 py-4 text-left font-semibold "+(value===id?"border-[#234a3d] bg-[#e4eee6]":"border-[#d4ddd5] bg-white")} onClick={()=>setValue(id)}>{label}</button>)}</div>;
  const counter = (label: string, value: number, setValue: (n:number)=>void,min:number,max:number) => <div className="flex items-center justify-between gap-2"><span>{label}</span><div className="flex items-center gap-3"><button type="button" aria-label={tr("Decrease ","Diminuir ")+label} disabled={value<=min} className="border rounded-md p-3 disabled:opacity-40" onClick={()=>setValue(Math.max(min,value-1))}>−</button><span className="w-6 text-center" aria-live="polite">{value}</span><button type="button" aria-label={tr("Increase ","Aumentar ")+label} disabled={value>=max} className="border rounded-md p-3 disabled:opacity-40" onClick={()=>setValue(Math.min(max,value+1))}>+</button></div></div>;
  return <section className="container-page max-w-3xl py-10">
    <p className="eyebrow">{tr("Booking prototype · not live","Protótipo de reserva · não publicado")}</p>
    <h1 className="text-3xl md:text-5xl my-4">{tr("Book your regular cleaning","Agende sua limpeza regular")}</h1>
    <p className="rounded-lg bg-[#f4f1df] p-4 text-sm mb-6">{tr("Demonstration only. Use fictional details. Nothing is sent, stored, booked or charged. For real requests, use the existing quote form.","Apenas demonstração. Use dados fictícios. Nada é enviado, armazenado, reservado ou cobrado. Para pedidos reais, use o formulário atual.")}</p>
    <nav aria-label={tr("Booking steps","Etapas da reserva")} className="grid grid-cols-4 text-center text-xs sm:text-sm gap-1">{labels.map((label,i)=><span key={label} aria-current={step===i?"step":undefined} className={"border-b-4 pb-3 "+(i<=step?"border-[#234a3d] text-[#234a3d] font-semibold":"border-[#dce5dd] text-muted-foreground")}>{i+1}. {label}</span>)}</nav>
    <div className="my-5 rounded-xl border border-[#dce5dd] bg-white p-4 flex justify-between items-center gap-4"><span className="text-sm">{tr("Illustrative regular-cleaning subtotal","Subtotal ilustrativo de limpeza regular")}</span><strong className="text-2xl">{gbp(hours*RATE_PENCE)}</strong></div>
    {done?<div role="status" className="rounded-xl border p-6 space-y-3"><h2 className="text-2xl">{tr("Preview complete","Demonstração concluída")}</h2><p>{tr("No booking or payment was created.","Nenhuma reserva ou cobrança foi criada.")}</p><a className="lcr-button" href="/#quote">{tr("Request a real quote","Solicitar orçamento real")}</a></div>:<div className="space-y-6">
      {step===0&&<>
        <h2 className="text-2xl">{tr("Customise your clean","Personalize sua limpeza")}</h2>
        <label className="block">{tr("Your postcode","Seu postcode")}<input className={input} value={postcode} onChange={e=>setPostcode(e.target.value)} onBlur={()=>setPostcode(normalisePostcode(postcode))} placeholder="SW1A 1AA"/></label>
        {counter(tr("Bedrooms","Quartos"),bedrooms,setBedrooms,0,10)}
        {counter(tr("Bathrooms","Banheiros"),bathrooms,setBathrooms,0,10)}
        {counter(tr("Cleaning hours","Horas de limpeza"),hours,setHours,MIN_HOURS,12)}
        <p className="text-sm text-muted-foreground">{tr("From £19.90/hour; minimum 3 hours. Duration and final price must be confirmed.","A partir de £19,90/hora; mínimo de 3 horas. Duração e preço final sujeitos à confirmação.")}</p>
        <h3 className="font-semibold">{tr("How often?","Com que frequência?")}</h3>{choice(frequencies,frequency,setFrequency)}
        <label className="flex items-center gap-3"><input type="checkbox" checked={supplies} onChange={e=>setSupplies(e.target.checked)}/>{tr("Please bring cleaning products (price to be confirmed)","Trazer produtos de limpeza (valor a confirmar)")}</label>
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
        <label className="block">{tr("Email (optional in prototype)","E-mail (opcional no protótipo)")}<input type="email" className={input} value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label className="block">{tr("Address line 1","Endereço linha 1")}<input className={input} value={address} onChange={e=>setAddress(e.target.value)}/></label>
        <label className="block">{tr("Address line 2 (optional)","Endereço linha 2 (opcional)")}<input className={input} value={address2} onChange={e=>setAddress2(e.target.value)}/></label>
        <label className="block">{tr("City","Cidade")}<input className={input} value={city} onChange={e=>setCity(e.target.value)}/></label><p>{tr("Postcode","Código postal")}: {postcode}</p>
      </>}
      {step===3&&<>
        <h2 className="text-2xl">{tr("Booking summary","Resumo da reserva")}</h2>
        <dl className="space-y-3 rounded-xl border p-5"><div className="flex justify-between"><dt>{tr("First clean","Primeira limpeza")}</dt><dd>{date}</dd></div><div className="flex justify-between"><dt>{tr("Arrival","Chegada")}</dt><dd>{windows.find(w=>w[0]===window)?.[1]}</dd></div><div className="flex justify-between"><dt>{tr("Frequency","Frequência")}</dt><dd>{frequencies.find(f=>f[0]===frequency)?.[1]}</dd></div><div className="flex justify-between"><dt>{hours} × £19.90</dt><dd>{gbp(hours*RATE_PENCE)}</dd></div><div className="flex justify-between"><dt>{tr("Cleaning products","Produtos de limpeza")}</dt><dd>{supplies?tr("To be confirmed","A confirmar"):tr("Customer supplies","Do cliente")}</dd></div><div className="border-t pt-3 flex justify-between font-semibold"><dt>{tr("Estimated subtotal","Subtotal estimado")}</dt><dd>{gbp(hours*RATE_PENCE)}</dd></div></dl>
        <div className="rounded-lg border p-4"><h3 className="font-semibold">{tr("Secure payment — planned Stripe integration","Pagamento seguro — integração Stripe planejada")}</h3><p className="text-sm mt-2">{tr("Card and supported wallets will be handled by Stripe after business verification and approved terms. No card fields are collected in this prototype.","Cartão e carteiras compatíveis serão processados pela Stripe após verificação e aprovação dos termos. Nenhum dado de cartão é coletado neste protótipo.")}</p></div>
      </>}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-3 justify-between"><button type="button" disabled={step===0} className="lcr-button-back disabled:opacity-40" onClick={()=>{setError("");setStep(s=>s-1);}}>{tr("Back","Voltar")}</button><button type="button" className="lcr-button" onClick={next}>{step===3?tr("Finish preview","Concluir demonstração"):tr("Continue","Continuar")}</button></div>
    </div>}
    <div className="mt-10 border-t pt-5 flex flex-wrap gap-4"><a className="underline" href="/#quote">{tr("Existing quote form","Formulário atual")}</a><a className="underline" href="https://wa.me/447999873253" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
  </section>;
}
