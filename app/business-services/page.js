import BusinessServiceInquiryForm from "@/components/BusinessServiceInquiryForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Business Services Request",
  description: "Request business, startup, sourcing, and registration support from Ajrak Impex International.",
  path: "/business-services",
});

export default function BusinessServicesPage() {
  return <BusinessServiceInquiryForm />;
}
