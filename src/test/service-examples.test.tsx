import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {I18nProvider} from "../lib/i18n";
import {SERVICE_EXAMPLES,ServiceExamples} from "../components/site/ServiceExamples";
describe("Service examples",()=>{
 it("keeps four unique examples and discloses illustrative status",()=>{
  expect(new Set(SERVICE_EXAMPLES.map(x=>x.id)).size).toBe(4);
  const html=renderToStaticMarkup(<I18nProvider><ServiceExamples/></I18nProvider>);
  expect(html).toContain("not completed GoodSpotless customer jobs");
  expect(html).toContain("AI-generated illustrations");
  expect(html).toContain("service=office-cleaning");
 });
 it("shows only the relevant service",()=>{
  const html=renderToStaticMarkup(<I18nProvider><ServiceExamples slug="office-cleaning"/></I18nProvider>);
  expect(html).toContain("A shared office after a working day");
  expect(html).not.toContain("A bathroom after renovation");
 });
});