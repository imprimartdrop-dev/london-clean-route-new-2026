import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {I18nProvider} from "../lib/i18n";
import {MovingOutChecklist} from "../components/site/MovingOutChecklist";
describe("Move-out resource",()=>{
 it("renders eight accessible tasks, a reset and print button, and no deposit guarantee",()=>{
 const html=renderToStaticMarkup(<I18nProvider><MovingOutChecklist/></I18nProvider>);
 const doc=new DOMParser().parseFromString(html,"text/html");
 expect(doc.querySelectorAll('input[type="checkbox"]')).toHaveLength(8);
 expect(doc.querySelectorAll("button")).toHaveLength(2);
 expect(html).toContain("not a certification or a deposit guarantee");
 });
});