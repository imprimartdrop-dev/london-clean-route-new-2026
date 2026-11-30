import {describe,it,expect} from "vitest";
import {AREA_PILOTS,areaHead,type AreaKey} from "../components/site/AreaLanding";
import {SERVICE_PATHS} from "../components/site/ServiceLanding";
import {readFileSync} from "node:fs";
const keys=Object.keys(AREA_PILOTS) as AreaKey[];
describe("SEO Premium 360 local release guard",()=>{
 it("gives each pilot its own title, canonical and useful local details",()=>{
   const heads=keys.map(k=>areaHead(k));
   expect(new Set(heads.map(h=>h.meta[0].title)).size).toBe(keys.length);
   expect(new Set(heads.map(h=>h.links[0].href)).size).toBe(keys.length);
   expect(new Set(keys.map(k=>AREA_PILOTS[k].detail)).size).toBe(keys.length);
   for(const k of keys)expect(areaHead(k).links[0].href).toBe("https://goodspotless.uk/cleaners-"+k);
 });
 it("allows approved local pages to be indexed",()=>{
   for(const k of keys)expect(areaHead(k).meta.some(m=>m.name==="robots"&&m.content==="index, follow")).toBe(true);
 });
 it("includes approved pages and excludes private routes",()=>{
   const xml=readFileSync("public/sitemap.xml","utf8");
   for(const path of ["/admin","/booking-preview","/customer-account-preview"])expect(xml).not.toContain("https://goodspotless.uk"+path);
   for(const path of [...keys.map(k=>"/cleaners-"+k),...Object.values(SERVICE_PATHS)])expect(xml).toContain("https://goodspotless.uk"+path);
 });
});
