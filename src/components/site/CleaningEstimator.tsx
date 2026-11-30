import {useState} from "react";
import {useI18n} from "../../lib/i18n";
import {regularCleaningEstimate,planningMinutes,type VisitFrequency} from "../../lib/cleaning-estimate";
import {serviceQuoteHref} from "../../lib/service-quote-link";
export function CleaningEstimator(){
 const {lang}=useI18n();const tr=(en:string,pt:string)=>lang==="en"?en:pt;
 const [bedrooms,setBedrooms]=useState(2),[bathrooms,setBathrooms]=useState(1),[extras,setExtras]=useState(0),[minutes,setMinutes]=useState(180),[frequency,setFrequency]=useState<VisitFrequency>("weekly");
 const suggested=planningMinutes(bedrooms,bathrooms,extras);
 const estimate=regularCleaningEstimate(minutes,frequency);
 const money=(p:number)=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(p/100);
 const numberOptions=(max:number)=>Array.from({length:max+1},(_,i)=><option key={i} value={i}>{i}</option>);
 return <section className="rounded-xl border p-5 md:p-8 space-y-5" aria-labelledby="cleaning-estimator-title">
 <h2 id="cleaning-estimator-title" className="text-2xl">{tr("Cleaning cost and time calculator","Calculadora de preço e duração da limpeza")}</h2>
 <p>{tr("Plan a regular clean using our advertised starting rate of £19.90 per hour, with a three-hour minimum. This calculator is illustrative, not a booking or guaranteed quote.","Planeje uma limpeza regular pela tarifa inicial anunciada de £19,90 por hora, com mínimo de três horas. O cálculo é ilustrativo, não uma reserva nem preço garantido.")}</p>
 <div className="grid gap-4 sm:grid-cols-2">
 <label className="grid gap-2">{tr("Bedrooms","Quartos")}<select className="rounded border bg-background p-2" value={bedrooms} onChange={e=>setBedrooms(Number(e.target.value))}>{numberOptions(10)}</select></label>
 <label className="grid gap-2">{tr("Bathrooms","Banheiros")}<select className="rounded border bg-background p-2" value={bathrooms} onChange={e=>setBathrooms(Number(e.target.value))}>{numberOptions(10)}</select></label>
 <label className="grid gap-2">{tr("Extra time for priorities","Tempo adicional para prioridades")}<select className="rounded border bg-background p-2" value={extras} onChange={e=>setExtras(Number(e.target.value))}>{Array.from({length:7},(_,i)=><option key={i} value={i*30}>{i*30} min</option>)}</select></label>
 <label className="grid gap-2">{tr("Visit duration","Duração da visita")}<select className="rounded border bg-background p-2" value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>{Array.from({length:11},(_,i)=><option key={i} value={180+i*30}>{3+i/2} h</option>)}</select></label>
 <label className="grid gap-2">{tr("Frequency","Frequência")}<select className="rounded border bg-background p-2" value={frequency} onChange={e=>setFrequency(e.target.value as VisitFrequency)}><option value="weekly">{tr("Weekly","Semanal")}</option><option value="fortnightly">{tr("Fortnightly","Quinzenal")}</option></select></label>
 </div>
 <div aria-live="polite" className="rounded-lg border p-4 space-y-2">
 <p>{tr("Planning suggestion: ","Sugestão de planejamento: ")}{suggested/60} h. {tr("Not a measured service duration; condition and scope matter.","Não é uma duração medida; depende do escopo e estado do imóvel.")}</p>
 {suggested<=480?<button type="button" className="underline" onClick={()=>setMinutes(suggested)}>{tr("Use suggested time","Usar tempo sugerido")}</button>:<p>{tr("Larger scopes need a tailored quote.","Escopos maiores precisam de orçamento personalizado.")}</p>}
 <p className="text-2xl font-semibold">{money(estimate.visitPence)} <span className="text-sm font-normal">{tr("starting-price example per visit","exemplo de valor inicial por visita")}</span></p>
 <p>{tr("Average monthly planning amount: ","Média mensal para planejamento: ")}{money(estimate.averageMonthlyPence)}</p>
 <p className="text-sm">{tr("Based on 52 weeks per year; actual monthly visits vary. Extras, supplies and final availability are confirmed separately.","Baseado em 52 semanas por ano; as visitas por mês variam. Adicionais, produtos e disponibilidade serão confirmados separadamente.")}</p>
 </div>
 <a className="lcr-button inline-flex" href={serviceQuoteHref("regular-domestic-cleaning")}>{tr("Request a tailored quote","Solicitar orçamento personalizado")}</a>
 </section>;
}
