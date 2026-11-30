import { createFileRoute } from "@tanstack/react-router";
import { ServiceLanding } from "../components/site/ServiceLanding";
import { getService } from "../lib/content";
const service = getService("after-builders-cleaning")!;
export const Route = createFileRoute("/after-builders-cleaning-london")({
  head: () => ({meta:[{title:service.seoTitle},{name:"description",content:service.seoDescription},{name:"robots",content:"noindex, follow"}],links:[{rel:"canonical",href:"https://goodspotless.uk/after-builders-cleaning-london"}]}),
  component: () => <ServiceLanding slug="after-builders-cleaning"/>,
});
