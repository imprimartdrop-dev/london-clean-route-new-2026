export const REGULAR_START_PENCE=1990;
export const MINIMUM_MINUTES=180;
export type VisitFrequency="weekly"|"fortnightly";
export function regularCleaningEstimate(minutes:number,frequency:VisitFrequency){
 if(!Number.isInteger(minutes)||minutes<MINIMUM_MINUTES||minutes>480||minutes%30!==0)throw new Error("Choose 3–8 hours in half-hour increments");
 if(frequency!=="weekly"&&frequency!=="fortnightly")throw new Error("Unsupported frequency");
 const visitPence=Math.round(REGULAR_START_PENCE*minutes/60);
 const annualVisits=frequency==="weekly"?52:26;
 return {visitPence,annualVisits,averageMonthlyPence:Math.round(visitPence*annualVisits/12)};
}
export function planningMinutes(bedrooms:number,bathrooms:number,extraMinutes:number){
 if(![bedrooms,bathrooms].every(x=>Number.isInteger(x)&&x>=0&&x<=10)||!Number.isInteger(extraMinutes)||extraMinutes<0||extraMinutes>180||extraMinutes%30!==0)throw new Error("Invalid planning inputs");
 return Math.max(MINIMUM_MINUTES,Math.ceil((90+bedrooms*30+bathrooms*30+extraMinutes)/30)*30);
}
