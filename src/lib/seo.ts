import type {ServiceSlug} from "./content";
export const SITE_URL="https://goodspotless.uk";
export const ORGANIZATION_ID=SITE_URL+"/#organization";
export const AREA_PATHS={islington:"/cleaners-islington",clapham:"/cleaners-clapham",ealing:"/cleaners-ealing"} as const;
export const SERVICE_PATHS:Record<ServiceSlug,string>={
 "regular-domestic-cleaning":"/domestic-cleaning-london",
 "deep-cleaning":"/deep-cleaning-london",
 "end-of-tenancy-cleaning":"/end-of-tenancy-cleaning-london",
 "short-let-changeovers":"/airbnb-cleaning-london",
 "office-cleaning":"/office-cleaning-london",
 "after-builders-cleaning":"/after-builders-cleaning-london",
};
export const GUIDE_PATHS={prices:"/guides/cleaning-prices-london",moving:"/guides/end-of-tenancy-cleaning-checklist"} as const;
export const organizationSchema={"@context":"https://schema.org","@type":"Organization","@id":ORGANIZATION_ID,name:"GoodSpotless",url:SITE_URL+"/",logo:SITE_URL+"/goodspotless-topo.webp"};
export function breadcrumbSchema(name:string,path:string){
 return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:SITE_URL+"/"},{"@type":"ListItem",position:2,name,item:SITE_URL+path}]};
}
export function serviceSchema(name:string,path:string,description:string){
 return {"@context":"https://schema.org","@type":"Service",name,description,url:SITE_URL+path,provider:{"@id":ORGANIZATION_ID},areaServed:{"@type":"City",name:"London"}};
}
export function safeJsonLd(value:unknown){return JSON.stringify(value).replace(/</g,"\\u003c");}
