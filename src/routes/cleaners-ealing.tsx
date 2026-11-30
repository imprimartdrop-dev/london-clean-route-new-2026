import {createFileRoute} from "@tanstack/react-router";
import {AreaLanding,areaHead} from "../components/site/AreaLanding";
export const Route=createFileRoute("/cleaners-ealing")({head:()=>areaHead("ealing"),component:()=> <AreaLanding area="ealing"/>});
