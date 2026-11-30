import {afterEach,beforeEach,describe,it,expect,vi} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {I18nProvider} from "../lib/i18n";
import {CleaningEstimator} from "../components/site/CleaningEstimator";
import {MovingOutChecklist} from "../components/site/MovingOutChecklist";
beforeEach(()=>localStorage.clear());
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe("Public SEO tools: actual interactions",()=>{
 it("recalculates price when visit duration and frequency change",()=>{
 render(<I18nProvider><CleaningEstimator/></I18nProvider>);
 expect(screen.getByText("£59.70",{exact:false})).toBeTruthy();
 expect(screen.getByText("£258.70",{exact:false})).toBeTruthy();
 fireEvent.change(screen.getByLabelText("Visit duration"),{target:{value:"240"}});
 expect(screen.getByText("£79.60",{exact:false})).toBeTruthy();
 fireEvent.change(screen.getByLabelText("Frequency"),{target:{value:"fortnightly"}});
 expect(screen.getByText("£172.47",{exact:false})).toBeTruthy();
 });
 it("applies a new suggested duration after room inputs change",()=>{
 render(<I18nProvider><CleaningEstimator/></I18nProvider>);
 fireEvent.change(screen.getByLabelText("Bedrooms"),{target:{value:"4"}});
 fireEvent.change(screen.getByLabelText("Bathrooms"),{target:{value:"2"}});
 fireEvent.change(screen.getByLabelText("Extra time for priorities"),{target:{value:"60"}});
 fireEvent.click(screen.getByRole("button",{name:"Use suggested time"}));
 expect((screen.getByLabelText("Visit duration") as HTMLSelectElement).value).toBe("330");
 expect(screen.getByText("£109.45",{exact:false})).toBeTruthy();
 });
 it("checks, unchecks and resets checklist items; print calls the browser",()=>{
 const print=vi.spyOn(window,"print").mockImplementation(()=>{});
 render(<I18nProvider><MovingOutChecklist/></I18nProvider>);
 const boxes=screen.getAllByRole("checkbox") as HTMLInputElement[];
 fireEvent.click(boxes[0]);fireEvent.click(boxes[1]);
 expect(screen.getByText("2/8 items checked")).toBeTruthy();
 fireEvent.click(boxes[0]);
 expect(screen.getByText("1/8 items checked")).toBeTruthy();
 fireEvent.click(screen.getByRole("button",{name:"Reset checklist"}));
 expect(screen.getByText("0/8 items checked")).toBeTruthy();
 expect(boxes.every(box=>!box.checked)).toBe(true);
 fireEvent.click(screen.getByRole("button",{name:"Print this guide"}));
 expect(print).toHaveBeenCalledOnce();
 });
});
