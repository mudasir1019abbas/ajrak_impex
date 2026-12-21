import { query } from "@/lib/db";

const optionalValue = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);

export async function createBusinessServiceInquiry(inquiry) {
  await query(
    `INSERT INTO business_service_inquiries
      (business_status, existing_business_name, years_in_operation, business_category,
       startup_name, target_sector, startup_guidance, name, email, phone, location, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      inquiry.businessStatus,
      inquiry.businessStatus === "existing" ? optionalValue(inquiry.existingName) : null,
      inquiry.businessStatus === "existing" ? inquiry.yearsOperating : null,
      inquiry.businessStatus === "existing" ? inquiry.existingCategory : null,
      inquiry.businessStatus === "startup" ? optionalValue(inquiry.startupName) : null,
      inquiry.businessStatus === "startup" ? inquiry.startupSector : null,
      inquiry.businessStatus === "startup" ? optionalValue(inquiry.startupGuidance) : null,
      inquiry.name.trim(),
      inquiry.email.trim().toLowerCase(),
      inquiry.phone.trim(),
      inquiry.location.trim(),
      optionalValue(inquiry.notes),
    ]
  );
}

export async function createEducationServiceInquiry(inquiry) {
  await query(
    `INSERT INTO education_service_inquiries
      (requested_service, current_education_level, applying_for, preferred_destination,
       target_timeline, documents, name, email, phone, city_district, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      inquiry.educationService,
      inquiry.educationLevel,
      inquiry.applyingFor,
      optionalValue(inquiry.destination),
      optionalValue(inquiry.timeline),
      JSON.stringify(inquiry.documents),
      inquiry.name.trim(),
      inquiry.email.trim().toLowerCase(),
      inquiry.phone.trim(),
      inquiry.city,
      optionalValue(inquiry.notes),
    ]
  );
}
