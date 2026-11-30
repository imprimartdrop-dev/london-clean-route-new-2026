import {createFileRoute} from "@tanstack/react-router";
import {AreaLanding,areaHead} from "../components/site/AreaLanding";
export const Route=createFileRoute("/cleaners-islington")({head:()=>areaHead("islington"),component:()=> <AreaLanding area="islington"/>});
