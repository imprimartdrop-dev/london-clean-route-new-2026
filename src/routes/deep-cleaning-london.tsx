import { createFileRoute } from "@tanstack/react-router";
import { ServiceLanding } from "../components/site/ServiceLanding";
import { getService } from "../lib/content";
const service = getService("deep-cleaning")!;
export const Route = createFileRoute("/deep-cleaning-london")({
  head: () => ({meta:[{title:service.seoTitle},{name:"description",content:service.seoDescription},{name:"robots",content:"noindex, follow"}],links:[{rel:"canonical",href:"https://goodspotless.uk/deep-cleaning-london"}]}),
  component: () => <ServiceLanding slug="deep-cleaning"/>,
});
