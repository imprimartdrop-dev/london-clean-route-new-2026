import { getService, type ServiceSlug } from "./content";
export function serviceQuoteHref(slug:ServiceSlug):string {
  return "/?service="+encodeURIComponent(slug)+"#quote";
}
export function serviceFromSearch(search:string):ServiceSlug|undefined {
  const value=new URLSearchParams(search).get("service");
  return value ? getService(value)?.slug : undefined;
}
