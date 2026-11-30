import {useState} from "react";
import {useI18n} from "../../lib/i18n";
const items=[
 ["Agree the inventory and handover deadline","Combine a vistoria e o prazo de entrega"],
 ["Remove belongings and arrange safe access","Retire os pertences e combine acesso seguro"],
 ["Confirm water, electricity and working equipment","Confirme água, energia e equipamentos"],
 ["Agree kitchen appliance and cupboard scope","Combine limpeza de eletrodomésticos e armários"],
 ["Check bathrooms, taps and shower screens","Confira banheiros, torneiras e box"],
 ["Agree accessible windows, skirting and floor cleaning","Combine limpeza de janelas acessíveis, rodapés e pisos"],
 ["Identify damage and separate specialist work","Identifique danos e serviços especializados"],
 ["Review the agreed scope and retain your documents","Confira o escopo e guarde seus documentos"]
] as const;
export function MovingOutChecklist(){
 const {lang}=useI18n();const tr=(en:string,pt:string)=>lang==="en"?en:pt;
 const [done,setDone]=useState<number[]>([]);
 return <section aria-labelledby="moving-checklist-title" className="rounded-xl border p-5 md:p-8 space-y-4">
 <h2 id="moving-checklist-title" className="text-2xl font-medium">{tr("Interactive move-out cleaning checklist","Checklist interativo de limpeza de saída")}</h2>
 <p>{tr("Use this free planning checklist before your property handover. It is not a certification or a deposit guarantee. Your selections stay on this page and are not sent to us.","Use este checklist gratuito antes da entrega do imóvel. Não é certificação nem garantia de caução. Suas seleções ficam nesta página e não são enviadas à empresa.")}</p>
 <p aria-live="polite">{done.length}/{items.length} {tr("items checked","itens marcados")}</p>
 <ul className="space-y-3">{items.map(([en,pt],i)=><li key={en}><label className="flex gap-3 items-start cursor-pointer"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={done.includes(i)} onChange={e=>setDone(prev=>e.target.checked?[...prev.filter(x=>x!==i),i]:prev.filter(x=>x!==i))}/><span>{tr(en,pt)}</span></label></li>)}</ul>
 <div className="flex flex-wrap gap-4 print:hidden"><button type="button" className="underline" onClick={()=>setDone([])}>{tr("Reset checklist","Limpar checklist")}</button><button type="button" className="lcr-button" onClick={()=>window.print()}>{tr("Print this guide","Imprimir este guia")}</button></div>
 </section>;
}
