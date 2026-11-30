import {describe,it,expect} from "vitest";
import {regularCleaningEstimate,planningMinutes} from "../lib/cleaning-estimate";
describe("Transparent cleaning calculator",()=>{
 it("uses the advertised rate, not an invented discount",()=>{
 expect(regularCleaningEstimate(180,"weekly")).toEqual({visitPence:5970,annualVisits:52,averageMonthlyPence:25870});
 expect(regularCleaningEstimate(180,"fortnightly")).toEqual({visitPence:5970,annualVisits:26,averageMonthlyPence:12935});
 expect(regularCleaningEstimate(210,"weekly").visitPence).toBe(6965);
 });
 it("validates durations and frequency",()=>{
 for(const duration of [0,179,181,481,Infinity,NaN])expect(()=>regularCleaningEstimate(duration,"weekly")).toThrow();
 expect(()=>regularCleaningEstimate(180,"daily" as never)).toThrow();
 });
 it("keeps planning time separate from measured duration",()=>{
 expect(planningMinutes(2,1,0)).toBe(180);
 expect(planningMinutes(4,2,60)).toBe(330);
 expect(planningMinutes(10,10,180)).toBeGreaterThan(480);
 expect(()=>planningMinutes(-1,1,0)).toThrow();
 });
});
