import { createFileRoute } from "@tanstack/react-router";
import { ServiceLanding } from "../components/site/ServiceLanding";
import { getService } from "../lib/content";
const service = getService("end-of-tenancy-cleaning")!;
export const Route = createFileRoute("/end-of-tenancy-cleaning-london")({
  head: () => ({meta:[{title:service.seoTitle},{name:"description",content:service.seoDescription},{name:"robots",content:"noindex, follow"}],links:[{rel:"canonical",href:"https://goodspotless.uk/end-of-tenancy-cleaning-london"}]}),
  component: () => <ServiceLanding slug="end-of-tenancy-cleaning"/>,
});
