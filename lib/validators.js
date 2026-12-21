// Validation shared by the browser forms and the API routes, so both always
// agree. Each validator returns an object of { field: message } ({} = valid).

export const GENERAL_CONTACT_SUBJECTS = [
  "General Question",
  "Business Registration & Consultancy",
  "Partnership",
  "Other",
];

export const PRODUCT_CATEGORIES = [
  "Machinery",
  "Electronic Items",
  "Gaming Gadgets",
  "Other Gadgets",
  "Mobile Accessories",
  "Toys",
  "Sleeping and Traveling Items",
  "Shoes",
  "Home Décor",
  "Kitchen Accessories",
  "Jewelry",
  "Industrial Chemicals",
];

export const INQUIRY_SERVICE_AREAS = [
  "Global Trade",
  "Business Registration & Compliance",
  "Business & Foreign Consultancy",
  "Business Development & Innovation",
];

export const INQUIRY_AREAS = [
  ...PRODUCT_CATEGORIES,
  "Sodium Dithionite (Rangkat)",
  ...INQUIRY_SERVICE_AREAS,
  "Investor / Shareholder Participation",
];

export const CONTACT_SUBJECTS = [
  ...GENERAL_CONTACT_SUBJECTS,
  "General inquiry",
  ...INQUIRY_AREAS,
  "Consultation Request",
  "Ajrak textiles",
  "Import / Export",
  "Logistics quote",
  "Partnership",
  "Product Inquiry",
  ...INQUIRY_SERVICE_AREAS,
].filter((subject, index, subjects) => subjects.indexOf(subject) === index);

export const SIGNUP_AGREEMENT_TEXT = "I agree to the Terms of Service and Privacy Policy.";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const str = (v) => (typeof v === "string" ? v : "");

export function validateLogin(v) {
  const e = {};
  if (!EMAIL_RE.test(str(v.email)) || str(v.email).length > 254) e.email = "Enter a valid email address.";
  if (str(v.password).length < 6) e.password = "Password must be at least 6 characters.";
  else if (str(v.password).length > 128) e.password = "Password is too long.";
  return e;
}
export function validateRegister(v) {
  const e = {};
  if (str(v.name).trim().length < 2) e.name = "Please enter your full name.";
  else if (str(v.name).trim().length > 80) e.name = "Name is too long.";
  if (!EMAIL_RE.test(str(v.email)) || str(v.email).length > 254) e.email = "Enter a valid email address.";
  if (str(v.password).length < 8) e.password = "Use at least 8 characters.";
  else if (str(v.password).length > 128) e.password = "Password is too long.";
  if (v.agree !== true) e.agree = "Please accept the terms and privacy policy to continue.";
  return e;
}

export function validateContact(v) {
  const e = {};
  if (str(v.name).trim().length < 2) e.name = "Please enter your full name.";
  else if (str(v.name).trim().length > 100) e.name = "Name is too long.";
  const email = str(v.email).trim();
  const phone = str(v.phone).trim();
  if (!email && !phone) e.contact = "Enter an email or phone / WhatsApp number.";
  if (email && (!EMAIL_RE.test(email) || email.length > 254)) {
    e.email = "Enter a valid email address.";
  }
  if (
    phone &&
    (phone.length > 32 ||
      !/^[+\d\s().-]+$/.test(phone) ||
      phone.replace(/\D/g, "").length < 7 ||
      phone.replace(/\D/g, "").length > 15)
  ) {
    e.phone = "Enter a valid phone / WhatsApp number.";
  }
  if (!CONTACT_SUBJECTS.includes(str(v.subject).trim())) e.subject = "Choose a subject.";
  if (str(v.message).trim().length < 10) e.message = "Message should be at least 10 characters.";
  else if (str(v.message).trim().length > 5000) e.message = "Message is too long (5000 characters max).";
  return e;
}

const BUSINESS_STATUSES = ["existing", "startup"];
const BUSINESS_YEARS = ["under-1", "1-3", "3-5", "5-plus"];
const BUSINESS_CATEGORIES = ["retail", "wholesale", "ecommerce", "manufacturing", "services"];
const STARTUP_SECTORS = ["ecommerce", "electronics", "machinery", "home-kitchen", "services"];
const STARTUP_GUIDANCE = ["validation", "registration", "sourcing", "ecommerce-setup"];
const EDUCATION_SERVICES = [
  "Education Consultancy",
  "Form & Application Filling",
  "Document Preparation",
  "Complete Support Package",
];
const EDUCATION_LEVELS = ["Matric / O-Level", "Intermediate / A-Level", "Bachelor's", "Master's", "Other"];
const EDUCATION_PROGRAMS = ["Undergraduate", "Postgraduate", "Scholarship", "Other"];
const STUDY_DESTINATIONS = ["Pakistan", "China", "United Kingdom", "Other"];
const INTAKE_TIMELINES = ["Next available intake", "Within 6 months", "Within 12 months", "Still exploring"];
const STUDENT_DOCUMENTS = [
  "Academic Transcripts / Marksheets",
  "CNIC / B-Form",
  "CV / Resume",
  "IELTS / Language Certificate",
];
const SERVICE_CITIES = ["Khairpur Mirs", "Karachi", "Sukkur", "Hyderabad", "Other"];

function validateInquiryContact(v, errors) {
  const name = str(v.name).trim();
  const email = str(v.email).trim();
  const phone = str(v.phone).trim();

  if (name.length < 2) errors.name = "Please enter your full name.";
  else if (name.length > 100) errors.name = "Name is too long.";

  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (
    phone.length > 32 ||
    !/^[+\d\s().-]+$/.test(phone) ||
    phone.replace(/\D/g, "").length < 7 ||
    phone.replace(/\D/g, "").length > 15
  ) {
    errors.phone = "Enter a valid phone / WhatsApp number.";
  }
}

function validateRequiredChoice(value, choices, field, label, errors) {
  if (!choices.includes(str(value))) errors[field] = `Choose a valid ${label}.`;
}

function validateOptionalText(value, field, label, maxLength, errors) {
  if (value === undefined || value === null || value === "") return;
  if (typeof value !== "string") {
    errors[field] = `Enter valid ${label}.`;
  } else if (value.trim().length > maxLength) {
    errors[field] = `${label} is too long.`;
  }
}

export function validateBusinessServiceInquiry(v) {
  const errors = {};
  validateInquiryContact(v, errors);
  validateRequiredChoice(v.businessStatus, BUSINESS_STATUSES, "businessStatus", "business status", errors);
  validateOptionalText(v.notes, "notes", "details", 2000, errors);

  const location = str(v.location).trim();
  if (!location) errors.location = "Enter your business location.";
  else if (location.length > 150) errors.location = "Location is too long.";

  if (v.businessStatus === "existing") {
    const businessName = str(v.existingName).trim();
    if (!businessName) errors.existingName = "Enter your registered or shop name.";
    else if (businessName.length > 150) errors.existingName = "Business name is too long.";
    validateRequiredChoice(v.yearsOperating, BUSINESS_YEARS, "yearsOperating", "years in operation", errors);
    validateRequiredChoice(v.existingCategory, BUSINESS_CATEGORIES, "existingCategory", "business category", errors);
  } else if (v.businessStatus === "startup") {
    validateOptionalText(v.startupName, "startupName", "startup name", 150, errors);
    validateRequiredChoice(v.startupSector, STARTUP_SECTORS, "startupSector", "target sector", errors);
    if (v.startupGuidance) {
      validateRequiredChoice(v.startupGuidance, STARTUP_GUIDANCE, "startupGuidance", "startup guidance option", errors);
    }
  }

  return errors;
}

export function validateEducationServiceInquiry(v) {
  const errors = {};
  validateInquiryContact(v, errors);
  validateRequiredChoice(v.educationService, EDUCATION_SERVICES, "educationService", "education service", errors);
  validateRequiredChoice(v.educationLevel, EDUCATION_LEVELS, "educationLevel", "education level", errors);
  validateRequiredChoice(v.applyingFor, EDUCATION_PROGRAMS, "applyingFor", "program", errors);
  validateRequiredChoice(v.city, SERVICE_CITIES, "city", "city or district", errors);
  validateOptionalText(v.notes, "notes", "details", 2000, errors);

  if (v.destination) {
    validateRequiredChoice(v.destination, STUDY_DESTINATIONS, "destination", "study destination", errors);
  }
  if (v.timeline) {
    validateRequiredChoice(v.timeline, INTAKE_TIMELINES, "timeline", "intake timeline", errors);
  }
  if (
    !Array.isArray(v.documents) ||
    v.documents.length > STUDENT_DOCUMENTS.length ||
    v.documents.some((document) => !STUDENT_DOCUMENTS.includes(document)) ||
    new Set(v.documents).size !== v.documents.length
  ) {
    errors.documents = "Choose valid available documents.";
  }

  return errors;
}
