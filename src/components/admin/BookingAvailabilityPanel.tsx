import { useEffect, useState, type FormEvent } from "react";
import { BACKEND_URL, PUBLISHABLE_KEY, getFreshSession, type AdminSession } from "../../lib/admin/admin-api";
type Area = { id:string; outward_code:string; label:string; active:boolean };
type Slot = { id:string; day:string; time_window:string; outward_code:string|null; capacity:number };
const localDay = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const windowNames:Record<string,string>={morning:"Manhã",afternoon:"Tarde",evening:"Noite"};
export function BookingAvailabilityPanel({session}:{session:AdminSession}){
  const [areas,setAreas]=useState<Area[]>([]);
  const [slots,setSlots]=useState<Slot[]>([]);
  const [code,setCode]=useState("");
  const [label,setLabel]=useState("");
  const [day,setDay]=useState("");
  const [area,setArea]=useState("");
  const [window,setWindow]=useState("morning");
  const [capacity,setCapacity]=useState("1");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [refresh,setRefresh]=useState(0);
  const [loaded,setLoaded]=useState(false);
  const request=async(table:"service_areas"|"availability",query:string,method="GET",body?:unknown,signal?:AbortSignal)=>{
    const fresh=await getFreshSession(session);
    const r=await fetch(BACKEND_URL+"/rest/v1/"+table+(query?"?"+query:""),{
      method,headers:{apikey:PUBLISHABLE_KEY,Authorization:"Bearer "+fresh.access_token,"Content-Type":"application/json",Prefer:"return=representation"},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",signal
    });
    if(!r.ok)throw new Error("request_failed");return r.json();
  };
  useEffect(()=>{
    const controller=new AbortController();setLoaded(false);
    void Promise.all([request("service_areas","select=id,outward_code,label,active&order=outward_code&limit=500","GET",undefined,controller.signal),request("availability","select=id,day,time_window,outward_code,capacity&day=gte."+localDay()+"&order=day.asc&limit=500","GET",undefined,controller.signal)]).then(([a,s])=>{if(!controller.signal.aborted){setAreas(a);setSlots(s);setLoaded(true);}}).catch(()=>{if(!controller.signal.aborted)setNotice("Não foi possível consultar a agenda.");});
    return()=>controller.abort();
  },[session,refresh]);
  const saveArea=async(e:FormEvent)=>{
    e.preventDefault();if(busy||!loaded)return;
    const outward=code.trim().toUpperCase();const name=label.trim();
    if(!/^[A-Z]{1,2}[0-9][A-Z0-9]?$/.test(outward)||name.length<2||name.length>100){setNotice("Informe um distrito postal válido e o nome da região.");return;}
    if(areas.some(a=>a.outward_code===outward)){setNotice("Esse distrito já está cadastrado.");return;}
    setBusy(true);setNotice("");
    try{await request("service_areas","","POST",{outward_code:outward,label:name,active:true});setCode("");setLabel("");setNotice("Região cadastrada.");setRefresh(n=>n+1);}catch{setNotice("Não foi possível cadastrar a região.");}finally{setBusy(false);}
  };
  const saveSlot=async(e:FormEvent)=>{
    e.preventDefault();if(busy||!loaded)return;
    const n=Number(capacity);
    if(!day||day<localDay()||!areas.some(a=>a.active&&a.outward_code===area)||!Number.isInteger(n)||n<0||n>20){setNotice("Informe data futura, região ativa e capacidade entre 0 e 20.");return;}
    const existing=slots.filter(s=>s.day===day&&s.time_window===window&&s.outward_code===area);
    if(existing.length>1){setNotice("Há horários duplicados; revisão administrativa necessária.");return;}
    setBusy(true);setNotice("");
    try{if(existing.length===1){await request("availability","id=eq."+encodeURIComponent(existing[0].id),"PATCH",{capacity:n});}else{await request("availability","","POST",{day,time_window:window,outward_code:area,capacity:n});}setNotice("Capacidade configurada. Não confirma reservas automaticamente.");setRefresh(v=>v+1);}catch{setNotice("Não foi possível salvar o horário.");}finally{setBusy(false);}
  };
  return <section className="mb-6 rounded-2xl border border-emerald-200 bg-white p-5 space-y-4">
    <h2 className="text-lg font-bold text-emerald-950">Agenda de reservas online</h2>
    <p className="text-sm text-slate-600">Configure apenas regiões e horários que a equipe realmente atende. Capacidade é o número máximo planejado, não disponibilidade garantida. Nenhuma reserva é confirmada automaticamente nesta versão.</p>
    <div className="grid gap-4 md:grid-cols-2">
      <form onSubmit={saveArea} className="space-y-3 rounded-xl border p-4"><h3 className="font-semibold">Região atendida</h3>
        <label className="block text-sm">Distrito postal (ex.: NW10)<input required maxLength={4} className="lcr-field w-full" value={code} onChange={e=>setCode(e.target.value)}/></label>
        <label className="block text-sm">Nome da região<input required maxLength={100} className="lcr-field w-full" value={label} onChange={e=>setLabel(e.target.value)}/></label>
        <button className="lcr-button" type="submit" disabled={busy||!loaded}>Cadastrar região</button>
      </form>
      <form onSubmit={saveSlot} className="space-y-3 rounded-xl border p-4"><h3 className="font-semibold">Capacidade de atendimento</h3>
        <label className="block text-sm">Data<input required type="date" min={localDay()} className="lcr-field w-full" value={day} onChange={e=>setDay(e.target.value)}/></label>
        <label className="block text-sm">Região<select required className="lcr-field w-full" value={area} onChange={e=>setArea(e.target.value)}><option value="">Selecione</option>{areas.filter(a=>a.active).map(a=><option key={a.id} value={a.outward_code}>{a.outward_code} — {a.label}</option>)}</select></label>
        <label className="block text-sm">Turno<select className="lcr-field w-full" value={window} onChange={e=>setWindow(e.target.value)}><option value="morning">Manhã</option><option value="afternoon">Tarde</option><option value="evening">Noite</option></select></label>
        <label className="block text-sm">Limite planejado (0 fecha o horário)<input required type="number" min={0} max={20} step={1} className="lcr-field w-full" value={capacity} onChange={e=>setCapacity(e.target.value)}/></label>
        <button className="lcr-button" type="submit" disabled={busy||!loaded}>Salvar horário</button>
      </form>
    </div>
    <button type="button" className="underline text-sm" disabled={busy} onClick={()=>setRefresh(n=>n+1)}>Atualizar agenda</button>
    {notice&&<p role="status" className="text-sm">{notice}</p>}
    {loaded&&<><p className="text-sm">{areas.filter(a=>a.active).length} regiões ativas · {slots.length} horários cadastrados</p>{slots.slice(0,30).map(s=><div key={s.id} className="flex justify-between gap-3 border-t py-2 text-sm"><span>{s.day} · {windowNames[s.time_window]||s.time_window} · {s.outward_code||"Geral"}</span><strong>{s.capacity}</strong></div>)}</>}
  </section>;
}
