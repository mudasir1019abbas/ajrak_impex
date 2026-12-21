import EducationServiceInquiryForm from "@/components/EducationServiceInquiryForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Student Educational Services Request",
  description: "Request student advisory, application, and document support from Ajrak Impex International.",
  path: "/education-services",
});

export default function EducationServicesPage() {
  return <EducationServiceInquiryForm />;
}
