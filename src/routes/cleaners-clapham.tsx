import {createFileRoute} from "@tanstack/react-router";
import {AreaLanding,areaHead} from "../components/site/AreaLanding";
export const Route=createFileRoute("/cleaners-clapham")({head:()=>areaHead("clapham"),component:()=> <AreaLanding area="clapham"/>});
