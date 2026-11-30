import {createFileRoute} from "@tanstack/react-router";
import {CleaningGuide,guideHead} from "../components/site/CleaningGuide";
export const Route=createFileRoute("/guides/end-of-tenancy-cleaning-checklist")({head:()=>guideHead("moving"),component:()=> <CleaningGuide guide="moving"/>});
