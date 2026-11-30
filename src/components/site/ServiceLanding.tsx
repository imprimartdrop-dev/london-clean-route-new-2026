import {ServiceExamples} from "./ServiceExamples";
import { serviceQuoteHref } from "../../lib/service-quote-link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { SERVICES, getService, type ServiceSlug } from "../../lib/content";
import { useI18n, pick } from "../../lib/i18n";
import livingPhoto from "../../assets/hero-living-room.jpg";
import bedroomPhoto from "../../assets/bedroom-shortlet.jpg";

import { SERVICE_PATHS, AREA_PATHS, GUIDE_PATHS, breadcrumbSchema, serviceSchema, safeJsonLd } from "../../lib/seo";
export { SERVICE_PATHS };
const details:Record<ServiceSlug,{heading:string;pt:string;questions:{q:string;a:string;pq:string;pa:string}[]}> = {
 "regular-domestic-cleaning":{heading:"Regular domestic cleaning in London",pt:"Limpeza residencial regular em Londres",questions:[
 {q:"How often can I arrange a clean?",a:"Choose weekly or fortnightly cleaning. We agree the schedule with you before confirming availability.",pq:"Com que frequência posso agendar?",pa:"Escolha limpeza semanal ou quinzenal. Confirmamos a disponibilidade antes de agendar."},
 {q:"What should I tell you about my home?",a:"Let us know the number of bedrooms and bathrooms, your priorities and any extras, so we can plan enough time.",pq:"O que devo informar sobre minha casa?",pa:"Informe quartos, banheiros, prioridades e adicionais para planejarmos o tempo necessário."}]},
 "deep-cleaning":{heading:"Deep cleaning services in London",pt:"Faxina pesada em Londres",questions:[
 {q:"How is a deep clean different from regular cleaning?",a:"A deep clean focuses on built-up dirt, neglected surfaces, skirting boards and other detailed tasks. Scope depends on the condition of your property.",pq:"Qual a diferença da limpeza regular?",pa:"A faxina pesada foca sujeira acumulada, rodapés e detalhes. O escopo depende do estado do imóvel."},
 {q:"Can I add oven cleaning?",a:"Yes, request oven cleaning and other extras in your quote. We confirm the scope and price before booking.",pq:"Posso incluir limpeza de forno?",pa:"Sim, solicite os adicionais no orçamento. Confirmamos o escopo e preço antes de agendar."}]},
 "end-of-tenancy-cleaning":{heading:"End of tenancy cleaning in London",pt:"Limpeza de fim de contrato em Londres",questions:[
 {q:"When should I arrange a move-out clean?",a:"Ideally after your belongings have been removed and before the inventory check. Tell us your key handover date when requesting a quote.",pq:"Quando devo agendar a limpeza de saída?",pa:"De preferência após retirar seus pertences e antes da vistoria. Informe a data de entrega das chaves."},
 {q:"Does cleaning guarantee my deposit back?",a:"No. Deposit decisions depend on your tenancy and inventory. We agree the cleaning scope with you before confirming the service.",pq:"A limpeza garante a devolução da caução?",pa:"Não. A devolução depende do contrato e da vistoria. Combinamos o escopo da limpeza antes do serviço."}]},
 "short-let-changeovers":{heading:"Airbnb cleaning and short-let changeovers in London",pt:"Limpeza de Airbnb em Londres",questions:[
 {q:"Can you work between guest bookings?",a:"Tell us both the check-out and check-in times. We confirm whether your turnaround can be accommodated.",pq:"Podem limpar entre reservas?",pa:"Informe os horários de saída e entrada dos hóspedes. Confirmamos se podemos atender."},
 {q:"How do linen and supplies work?",a:"Tell us what clean linen and consumables are available at the property, and agree any additional tasks in advance.",pq:"Como funcionam as roupas de cama e suprimentos?",pa:"Informe os itens disponíveis no imóvel e combine os serviços adicionais com antecedência."}]},
 "office-cleaning":{heading:"Office cleaning services in London",pt:"Limpeza de escritórios em Londres",questions:[
 {q:"Can cleaning happen outside office hours?",a:"Early or evening visits can be requested, subject to staff and route availability.",pq:"Podem limpar fora do expediente?",pa:"Horários cedo ou à noite podem ser solicitados, conforme disponibilidade."},
 {q:"How do you quote office cleaning?",a:"Provide the size, facilities, number of workstations, preferred frequency and access times. We tailor the quote to your workplace.",pq:"Como calculam o orçamento comercial?",pa:"Informe tamanho, instalações, estações de trabalho, frequência e horários. Personalizamos o orçamento."}]},
 "after-builders-cleaning":{heading:"After builders cleaning in London",pt:"Limpeza pós-obra em Londres",questions:[
 {q:"When can post-renovation cleaning start?",a:"Arrange cleaning once building work is complete and the site is safe to enter. Tell us which rooms were renovated.",pq:"Quando a limpeza pós-obra pode começar?",pa:"Após concluir a obra e garantir acesso seguro. Informe quais cômodos foram reformados."},
 {q:"Is construction waste removal included?",a:"We focus on cleaning dust and agreed surface residue. Heavy debris, hazardous materials and specialist waste removal must be arranged separately.",pq:"A remoção de entulho está incluída?",pa:"Nosso foco é poeira e resíduos superficiais acordados. Entulho pesado e materiais perigosos exigem serviço especializado."}]}
};
export function ServiceLanding({slug}:{slug:ServiceSlug}){
 const {lang}=useI18n(); const tr=(en:string,pt:string)=>lang==="en"?en:pt;
 const service=getService(slug)!;const d=details[slug];
 return <div className="container-page py-12 md:py-20 space-y-12">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(breadcrumbSchema(d.heading,SERVICE_PATHS[slug]))}}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(serviceSchema(d.heading,SERVICE_PATHS[slug],service.seoDescription))}}/>
  <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><a href="/" className="underline">{tr("Home","Início")}</a> / {pick(service.name,lang)}</nav>
  <section className="grid md:grid-cols-2 items-center gap-8">
   <div className="space-y-5"><p className="eyebrow">{tr("Professional cleaning · Greater London","Limpeza profissional · Grande Londres")}</p>
   <h1 className="text-4xl md:text-5xl font-medium">{tr(d.heading,d.pt)}</h1><p className="text-lg">{pick(service.intro,lang)}</p>
   <p>{pick(service.idealFor,lang)}</p>
   <a href={serviceQuoteHref(slug)} className="lcr-button inline-flex gap-2">{tr("Get a free quote","Solicitar orçamento grátis")} <ArrowRight size={18}/></a>
   <p className="text-sm text-muted-foreground">{tr("Dates and prices are confirmed before booking.","Datas e valores são confirmados antes do agendamento.")}</p></div>
   {(slug==="regular-domestic-cleaning"||slug==="short-let-changeovers")&&<img src={slug==="short-let-changeovers"?bedroomPhoto:livingPhoto} alt={tr("A clean and tidy home interior","Interior de casa limpo e organizado")} className="rounded-2xl w-full object-cover" width={800} height={600}/>}
  </section>
  <section><h2 className="text-2xl font-medium mb-5">{tr("What your clean can include","O que a limpeza pode incluir")}</h2><ul className="grid md:grid-cols-2 gap-3">{service.included.map(item=><li key={item.en} className="flex gap-3 rounded-xl border p-4"><Check className="shrink-0" size={20}/>{pick(item,lang)}</li>)}</ul></section>
  <section className="rounded-2xl border p-6 space-y-3"><h2 className="text-2xl font-medium flex gap-2"><MapPin size={24}/>{tr("Cleaning in Greater London","Limpeza na Grande Londres")}</h2><p>{tr("Send your postcode and preferred date. We confirm your service area, travel and availability before accepting the booking.","Informe seu postcode e data preferida. Confirmamos a região, deslocamento e disponibilidade antes de aceitar a reserva.")}</p><a href={serviceQuoteHref(slug)} className="underline font-semibold">{tr("Request your quote","Solicitar orçamento")}</a></section>
  <ServiceExamples slug={slug}/>
  <section><h2 className="text-2xl font-medium mb-4">{tr("Frequently asked questions","Perguntas frequentes")}</h2>{d.questions.map(q=><details key={q.q} className="border-b py-4"><summary className="font-semibold cursor-pointer">{tr(q.q,q.pq)}</summary><p className="mt-3">{tr(q.a,q.pa)}</p></details>)}</section>
  <section><h2 className="text-2xl font-medium mb-4">{tr("Other cleaning services","Outros serviços de limpeza")}</h2><div className="grid sm:grid-cols-2 gap-3">{SERVICES.filter(s=>s.slug!==slug).map(s=><a key={s.slug} className="rounded-xl border p-4 underline" href={SERVICE_PATHS[s.slug]}>{pick(s.name,lang)}</a>)}</div></section>
  <section className="space-y-3"><h2 className="text-2xl font-medium">{tr("Plan your local clean","Planeje sua limpeza local")}</h2><div className="flex flex-wrap gap-4">{Object.entries(AREA_PATHS).map(([name,path])=><a key={path} href={path} className="underline capitalize">{tr("Cleaners in ","Limpeza em ")}{name}</a>)}<a href={GUIDE_PATHS.prices} className="underline">{tr("Cleaning price guide","Guia de preços")}</a><a href={GUIDE_PATHS.moving} className="underline">{tr("Moving-out checklist","Checklist de mudança")}</a></div></section>
 </div>;
}
