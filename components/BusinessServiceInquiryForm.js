"use client";

import { useState } from "react";
import { Field } from "@/components/UI";
import ServiceInquiryHeader from "@/components/ServiceInquiryHeader";
import {
  ChoiceCard,
  SelectField,
  ServiceInquiryActions,
  ServiceInquiryFeedback,
} from "@/components/ServiceInquiryFields";
import useServiceInquirySubmission from "@/components/useServiceInquirySubmission";

export default function BusinessServiceInquiryForm() {
  const [businessStatus, setBusinessStatus] = useState("existing");

  const { submitting, feedback, submit, clearFeedback } =
    useServiceInquirySubmission();

  function onSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const value = (name) => String(formData.get(name) || "").trim();

    submit(
      {
        type: "business",
        businessStatus: value("businessStatus"),
        existingName: value("existingName"),
        yearsOperating: value("yearsOperating"),
        existingCategory: value("existingCategory"),
        startupName: value("startupName"),
        startupSector: value("startupSector"),
        startupGuidance: value("startupGuidance"),
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        location: value("location"),
        notes: value("notes"),
      },
      form
    );
  }

  function clearForm() {
    setBusinessStatus("existing");
    clearFeedback();
  }

  return (
    <section className="bg-slate-50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Left Side - Introduction */}
          <div className="lg:col-span-4">
            <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 lg:sticky lg:top-6">
              <ServiceInquiryHeader
                title="Business & Startup Services"
                description="Tell us about your business or startup and discover how our team can support your business journey."
              />

              <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Whether you already operate a local business or want
                  to launch a new startup, we can help you understand
                  the next steps.
                </p>

                <p className="font-semibold text-navy-800">
                  How we can help:
                </p>

                <ul className="list-inside list-disc space-y-2">
                  <li>Business development and consultancy</li>
                  <li>Startup planning and guidance</li>
                  <li>Business and tax registration support</li>
                  <li>Product sourcing and import guidance</li>
                  <li>E-commerce business setup</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Side - Unified Form */}
          <div className="lg:col-span-8">
            <form
              onSubmit={onSubmit}
              onReset={clearForm}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6"
            >
              <div className="mb-4">
                <h2 className="text-lg font-bold text-navy-800">
                  Business Inquiry Form
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Provide your details and business requirements.
                </p>
              </div>

              {/* Business Status */}
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-slate-700">
                  Which describes your current status? *
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <ChoiceCard
                    name="businessStatus"
                    value="existing"
                    checked={businessStatus === "existing"}
                    onChange={() => setBusinessStatus("existing")}
                    title="Existing Local Business"
                    description="I already run a shop, trade, or service"
                    required
                  />

                  <ChoiceCard
                    name="businessStatus"
                    value="startup"
                    checked={businessStatus === "startup"}
                    onChange={() => setBusinessStatus("startup")}
                    title="New Business / Startup"
                    description="I want to launch a new venture"
                    required
                  />
                </div>
              </div>

              {/* Business Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {businessStatus === "existing" ? (
                  <>
                    <Field
                      id="existing-name"
                      name="existingName"
                      label="Registered or shop name *"
                      placeholder="e.g., Sindh Craft Traders"
                      required
                      maxLength={150}
                    />

                    <SelectField
                      id="years-operating"
                      name="yearsOperating"
                      label="Years in operation *"
                      required
                    >
                      <option value="under-1">Less than 1 year</option>
                      <option value="1-3">1–3 years</option>
                      <option value="3-5">3–5 years</option>
                      <option value="5-plus">5+ years</option>
                    </SelectField>

                    <SelectField
                      id="existing-category"
                      name="existingCategory"
                      label="Current business category *"
                      required
                    >
                      <option value="retail">Retail Shop / Local Vendor</option>
                      <option value="wholesale">Wholesale & Distribution</option>
                      <option value="ecommerce">E-Commerce & Online Store</option>
                      <option value="manufacturing">Manufacturing / Workshop</option>
                      <option value="services">Local Services</option>
                    </SelectField>
                  </>
                ) : (
                  <>
                    <Field
                      id="startup-name"
                      name="startupName"
                      label="Proposed startup or idea name"
                      placeholder="e.g., Indus Tech Accessories"
                      maxLength={150}
                    />

                    <SelectField
                      id="startup-sector"
                      name="startupSector"
                      label="Target sector or product *"
                      required
                    >
                      <option value="ecommerce">E-Commerce & Online Retail</option>
                      <option value="electronics">
                        Electronics, Mobile & Gaming Gadgets
                      </option>
                      <option value="machinery">
                        Machinery & Small Manufacturing
                      </option>
                      <option value="home-kitchen">
                        Home Décor & Kitchen Goods
                      </option>
                      <option value="services">
                        Local Services / Consultancy
                      </option>
                    </SelectField>

                    <SelectField
                      id="startup-guidance"
                      name="startupGuidance"
                      label="First step you need help with"
                    >
                      <option value="validation">
                        Business Idea Validation & Roadmap
                      </option>
                      <option value="registration">
                        Company & Tax Registration
                      </option>
                      <option value="sourcing">
                        Initial Product Sourcing & Import
                      </option>
                      <option value="ecommerce-setup">
                        E-Commerce Store Launch
                      </option>
                    </SelectField>
                  </>
                )}

                {/* Contact Details */}
                <Field
                  id="business-name"
                  name="name"
                  label="Full name *"
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                  maxLength={100}
                />

                <Field
                  id="business-phone"
                  name="phone"
                  label="WhatsApp / Phone number *"
                  type="tel"
                  placeholder="+92 300 0000000"
                  autoComplete="tel"
                  required
                  maxLength={32}
                />

                <Field
                  id="business-email"
                  name="email"
                  label="Email address *"
                  type="email"
                  placeholder="you@business.pk"
                  autoComplete="email"
                  required
                  maxLength={254}
                />

                <Field
                  id="business-location"
                  name="location"
                  label="Location *"
                  placeholder="City or area"
                  required
                  maxLength={150}
                />
              </div>

              {/* Additional Details */}
              <div className="mt-3">
                <Field label="Additional Details" id="business-notes">
                  {(className) => (
                    <textarea
                      id="business-notes"
                      name="notes"
                      rows={2}
                      maxLength={2000}
                      placeholder="Share any products, challenges, or goals you would like to discuss..."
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
                  label="Submit Details"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}