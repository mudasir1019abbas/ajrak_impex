"use client";

import { Field } from "@/components/UI";
import ServiceInquiryHeader from "@/components/ServiceInquiryHeader";
import {
  SelectField,
  ServiceInquiryActions,
  ServiceInquiryFeedback,
} from "@/components/ServiceInquiryFields";
import useServiceInquirySubmission from "@/components/useServiceInquirySubmission";

export default function EducationServiceInquiryForm() {
  const { submitting, feedback, submit, clearFeedback } =
    useServiceInquirySubmission();

  function onSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const value = (name) => String(formData.get(name) || "").trim();

    submit(
      {
        type: "education",
        educationLevel: value("educationLevel"),
        applyingFor: value("applyingFor"),
        destination: value("destination"),
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        city: value("city"),
        notes: value("notes"),
      },
      form
    );
  }

  return (
    <section className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Left Side - Introduction */}
          <div className="lg:col-span-4">
            <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 lg:sticky lg:top-6">
              <ServiceInquiryHeader
                title="Student Educational Services"
                description="Share your study plans and our team will help you with admissions, scholarships and documentation."
              />

              <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Get professional guidance for your educational journey.
                  Our team can help you explore study opportunities and
                  understand admission requirements.
                </p>

                <p className="font-semibold text-navy-800">
                  How we can help:
                </p>

                <ul className="list-inside list-disc space-y-2">
                  <li>Educational and admission guidance</li>
                  <li>University and study destination guidance</li>
                  <li>Scholarship application support</li>
                  <li>Document preparation assistance</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Side - Inquiry Form */}
          <div className="lg:col-span-8">
            <form
              onSubmit={onSubmit}
              onReset={clearFeedback}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6"
            >
              <div className="mb-4">
                <h2 className="text-lg font-bold text-navy-800">
                  Student Inquiry Form
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in your details to get started.
                </p>
              </div>

              {/* Student and Academic Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <Field
                  id="student-name"
                  name="name"
                  label="Full name *"
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                  maxLength={100}
                />

                <Field
                  id="student-phone"
                  name="phone"
                  label="WhatsApp / Phone *"
                  type="tel"
                  placeholder="+92 300 0000000"
                  autoComplete="tel"
                  required
                  maxLength={32}
                />

                <Field
                  id="student-email"
                  name="email"
                  label="Email address *"
                  type="email"
                  placeholder="student@email.com"
                  autoComplete="email"
                  required
                  maxLength={254}
                />

                <SelectField
                  id="student-city"
                  name="city"
                  label="City / District *"
                  required
                >
                  <option value="Khairpur Mirs">Khairpur Mirs</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Sukkur">Sukkur</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Other">Other</option>
                </SelectField>

                <SelectField
                  id="applying-for"
                  name="applyingFor"
                  label="Applying for *"
                  required
                >
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Scholarship">Scholarship</option>
                  <option value="Other">Other</option>
                </SelectField>

                <SelectField
                  id="education-level"
                  name="educationLevel"
                  label="Current education level *"
                  required
                >
                  <option value="Matric / O-Level">Matric / O-Level</option>
                  <option value="Intermediate / A-Level">
                    Intermediate / A-Level
                  </option>
                  <option value="Bachelor's">Bachelor's</option>
                  <option value="Master's">Master's</option>
                  <option value="Other">Other</option>
                </SelectField>

                <SelectField
                  id="destination"
                  name="destination"
                  label="Preferred study destination"
                >
                  <option value="Pakistan">Pakistan</option>
                  <option value="China">China</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Other">Other</option>
                </SelectField>

              </div>

              {/* Additional Details */}
              <div className="mt-3">
                <Field
                  label="Additional Details (Optional)"
                  id="student-notes"
                >
                  {(className) => (
                    <textarea
                      id="student-notes"
                      name="notes"
                      rows={2}
                      maxLength={2000}
                      placeholder="Mention your desired field, university names, or documents you need help preparing..."
                      className={className}
                    />
                  )}
                </Field>
              </div>

              {/* Submission */}
              <div className="mt-4 border-t border-slate-200 pt-3">
                <ServiceInquiryFeedback feedback={feedback} />

                <ServiceInquiryActions
                  submitting={submitting}
                  label="Submit Student Request"
                />
              </div>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}