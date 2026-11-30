import { createFileRoute } from "@tanstack/react-router";
import { ServiceLanding } from "../components/site/ServiceLanding";
import { getService } from "../lib/content";
const service = getService("regular-domestic-cleaning")!;
export const Route = createFileRoute("/domestic-cleaning-london")({
  head: () => ({meta:[{title:service.seoTitle},{name:"description",content:service.seoDescription},{name:"robots",content:"noindex, follow"}],links:[{rel:"canonical",href:"https://goodspotless.uk/domestic-cleaning-london"}]}),
  component: () => <ServiceLanding slug="regular-domestic-cleaning"/>,
});
