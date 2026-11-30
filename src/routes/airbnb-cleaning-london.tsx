import { createFileRoute } from "@tanstack/react-router";
import { ServiceLanding } from "../components/site/ServiceLanding";
import { getService } from "../lib/content";
const service = getService("short-let-changeovers")!;
export const Route = createFileRoute("/airbnb-cleaning-london")({
  head: () => ({meta:[{title:service.seoTitle},{name:"description",content:service.seoDescription},{name:"robots",content:"noindex, follow"}],links:[{rel:"canonical",href:"https://goodspotless.uk/airbnb-cleaning-london"}]}),
  component: () => <ServiceLanding slug="short-let-changeovers"/>,
});
