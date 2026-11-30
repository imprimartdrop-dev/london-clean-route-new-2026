import {describe,it,expect} from "vitest";
import {SERVICES} from "./content";
import {serviceFromSearch,serviceQuoteHref} from "./service-quote-link";
describe("Service landing to quote links",()=>{
  it("maps every existing service to its own quote",()=>{
    for(const service of SERVICES){
      const href=serviceQuoteHref(service.slug);
      const parsed=new URL(href,"https://goodspotless.uk");
      expect(parsed.hash).toBe("#quote");
      expect(serviceFromSearch(parsed.search)).toBe(service.slug);
    }
  });
  it("rejects unknown and empty service values",()=>{
    expect(serviceFromSearch("?service=unknown")).toBeUndefined();
    expect(serviceFromSearch("?service=")).toBeUndefined();
    expect(serviceFromSearch("?service=https%3A%2F%2Fexample.com")).toBeUndefined();
    expect(serviceFromSearch("")).toBeUndefined();
  });
});
