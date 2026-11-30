import {createFileRoute} from "@tanstack/react-router";
import {CleaningGuide,guideHead} from "../components/site/CleaningGuide";
export const Route=createFileRoute("/guides/cleaning-prices-london")({head:()=>guideHead("prices"),component:()=> <CleaningGuide guide="prices"/>});
