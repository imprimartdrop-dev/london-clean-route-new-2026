import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {I18nProvider} from "../lib/i18n";
import {SERVICES} from "../lib/content";
import {ServiceLanding} from "../components/site/ServiceLanding";
import {AreaLanding,AREA_PILOTS,type AreaKey} from "../components/site/AreaLanding";
import {CleaningGuide,type GuideKey} from "../components/site/CleaningGuide";
import {AREA_PATHS,SERVICE_PATHS,GUIDE_PATHS,safeJsonLd,organizationSchema} from "../lib/seo";
import {readFileSync} from "node:fs";
const pages=[...SERVICES.map(s=>({path:SERVICE_PATHS[s.slug],element:<ServiceLanding slug={s.slug}/> })),...Object.keys(AREA_PILOTS).map(k=>({path:AREA_PATHS[k as AreaKey],element:<AreaLanding area={k as AreaKey}/> })),...Object.keys(GUIDE_PATHS).map(k=>({path:GUIDE_PATHS[k as GuideKey],element:<CleaningGuide guide={k as GuideKey}/> }))];
describe("SEO rendered page content",()=>{
 it.each(pages)("renders $path with one H1, crawlable links and valid breadcrumb data",({path,element})=>{
   const html=renderToStaticMarkup(<I18nProvider>{element}</I18nProvider>);
   const doc=new DOMParser().parseFromString(html,"text/html");
   expect(doc.querySelectorAll("h1")).toHaveLength(1);
   expect(doc.querySelector("h1")?.textContent?.trim().length).toBeGreaterThan(10);
   expect(doc.querySelectorAll("h2").length).toBeGreaterThanOrEqual(2);
   expect(doc.querySelector('a[href*="#quote"]')).not.toBeNull();
   const schemas=Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).map(s=>JSON.parse(s.textContent||"{}"));
   expect(schemas.some(s=>s["@type"]==="BreadcrumbList"&&s.itemListElement[1].item==="https://goodspotless.uk"+path)).toBe(true);
 });
 it("does not expose unapproved pages in the current sitemap",()=>{
   const xml=readFileSync("public/sitemap.xml","utf8");
   for(const {path} of pages)expect(xml).not.toContain("https://goodspotless.uk"+path);
 });
 it("uses truthful organization data and safely serializes markup",()=>{
   expect(organizationSchema.name).toBe("GoodSpotless");
   expect(organizationSchema).not.toHaveProperty("address");
   expect(safeJsonLd({x:"</script>"})).not.toContain("</script>");
 });
});
