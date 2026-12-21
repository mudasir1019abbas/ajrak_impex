"use client";

import { useState } from "react";

export default function useServiceInquirySubmission() {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(payload, form) {
    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/service-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({
          type: "error",
          message: result.message || "Unable to submit your request. Please try again.",
        });
        return;
      }

      form.reset();
      setFeedback({
        type: "success",
        message: result.message || "Thank you. Your service request has been received.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "Unable to submit your request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function clearFeedback() {
    setFeedback(null);
  }

  return { submitting, feedback, submit, clearFeedback };
}
