import {useI18n} from "../../lib/i18n";
import type {ServiceSlug} from "../../lib/content";
import {SERVICE_PATHS} from "../../lib/seo";
import {serviceQuoteHref} from "../../lib/service-quote-link";

export const SERVICE_EXAMPLES=[
 {id:"domestic-cleaning",slug:"regular-domestic-cleaning",title:"A regular kitchen and living-area clean",pt:"Limpeza regular de cozinha e sala",context:"A lived-in flat with everyday dishes, used worktops and floors.",contextPt:"Apartamento habitado, com louça do dia a dia, bancadas usadas e pisos.",plan:"Agree which dishes and surfaces to tackle first, wipe accessible worktops, clean the sink and finish the floors.",planPt:"Combine as prioridades da louça e superfícies, limpe bancadas acessíveis, pia e pisos."},
 {id:"end-of-tenancy",slug:"end-of-tenancy-cleaning",title:"An empty flat before handover",pt:"Apartamento vazio antes da entrega",context:"A moving-out scenario with dust, marks and carpeted rooms.",contextPt:"Exemplo de mudança com poeira, marcas e cômodos acarpetados.",plan:"Check the agreed inventory, vacuum floors, wipe accessible skirting boards and fittings, and identify damage needing separate repair.",planPt:"Confira a vistoria acordada, aspire pisos, limpe rodapés e acessórios acessíveis e identifique danos que precisam de reparo."},
 {id:"office-cleaning",slug:"office-cleaning",title:"A shared office after a working day",pt:"Escritório compartilhado após o expediente",context:"Used workstations, cups, papers and fingerprints on glass.",contextPt:"Estações de trabalho usadas, copos, papéis e marcas nos vidros.",plan:"Agree a clear-desk policy, clean accessible surfaces and glass, empty agreed bins and check the shared areas without disturbing documents.",planPt:"Combine regras para mesas, limpe superfícies acessíveis e vidros, esvazie lixeiras acordadas e confira áreas comuns sem mexer em documentos."},
 {id:"after-builders",slug:"after-builders-cleaning",title:"A bathroom after renovation",pt:"Banheiro após reforma",context:"Fine dust and residue after construction work has finished.",contextPt:"Poeira fina e resíduos após a conclusão da reforma.",plan:"Check that the site is safe and heavy debris has been removed; agree suitable products for the finishes and clean accessible surfaces and floors.",planPt:"Verifique se o ambiente é seguro e o entulho pesado foi retirado; combine produtos adequados ao acabamento e limpe superfícies e pisos acessíveis."}
] as const satisfies readonly {id:string;slug:ServiceSlug;title:string;pt:string;context:string;contextPt:string;plan:string;planPt:string}[];

const assets=import.meta.glob("../../assets/cases/*.webp",{eager:true,query:"?url",import:"default"}) as Record<string,string>;
function photo(id:string,width:number){return assets["../../assets/cases/"+id+"-"+width+".webp"];}
export function ServiceExamples({slug}:{slug?:ServiceSlug}){
 const {lang}=useI18n();const tr=(en:string,pt:string)=>lang==="en"?en:pt;
 const examples=SERVICE_EXAMPLES.filter(item=>!slug||item.slug===slug);
 if(!examples.length)return null;
 return <section className="space-y-5" aria-label={tr("Illustrative cleaning examples","Exemplos ilustrativos de limpeza")}>
 <div><h2 className="text-2xl md:text-3xl font-medium">{tr("What a cleaning visit can involve","Como pode ser uma visita de limpeza")}</h2><p className="mt-2 text-sm text-muted-foreground">{tr("Illustrative scenarios, not completed GoodSpotless customer jobs. Any sample images are AI-generated illustrations; actual results depend on the property and agreed scope.","Cenários ilustrativos, não atendimentos realizados pela GoodSpotless. As imagens de exemplo, quando presentes, são geradas por IA; resultados reais dependem do imóvel e do escopo acordado.")}</p></div>
 <div className={slug?"grid gap-4":"grid gap-5 sm:grid-cols-2"}>{examples.map(item=>{
 const mobile=photo(item.id,640),large=photo(item.id,1120);
 return <article key={item.id} className="rounded-2xl border overflow-hidden">
 {mobile&&large&&<figure><img src={mobile} srcSet={mobile+" 640w, "+large+" 1120w"} sizes={slug?"(max-width: 767px) 95vw, 750px":"(max-width: 639px) 95vw, 540px"} width={1120} height={840} className="w-full h-auto" loading="lazy" decoding="async" alt={tr("AI-generated illustrative cleaning comparison: "+item.title,"Comparação ilustrativa gerada por IA: "+item.pt)}/><figcaption className="px-4 py-2 text-xs text-muted-foreground">{tr("AI-generated illustration — not an actual client result","Ilustração gerada por IA — não é resultado de cliente real")}</figcaption></figure>}
 <div className="p-5 space-y-3"><h3 className="text-xl font-medium">{tr(item.title,item.pt)}</h3><p>{tr(item.context,item.contextPt)}</p><p>{tr(item.plan,item.planPt)}</p><div className="flex flex-wrap gap-4"><a className="underline" href={SERVICE_PATHS[item.slug]}>{tr("Service details","Detalhes do serviço")}</a><a className="underline font-semibold" href={serviceQuoteHref(item.slug)}>{tr("Request a quote","Solicitar orçamento")}</a></div></div>
 </article>})}</div>
 </section>;
}
