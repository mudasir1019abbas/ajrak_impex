import { connectDB } from "@/lib/db";
import { fail, json, readJson, serverError, tooMany } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";
import {
  validateBusinessServiceInquiry,
  validateEducationServiceInquiry,
} from "@/lib/validators";
import {
  createBusinessServiceInquiry,
  createEducationServiceInquiry,
} from "@/models/ServiceInquiry";

export async function POST(request) {
  const limit = rateLimit(request, "service-inquiry", { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 400);

  const validator =
    body.type === "business"
      ? validateBusinessServiceInquiry
      : body.type === "education"
        ? validateEducationServiceInquiry
        : null;
  if (!validator) return fail("Choose a valid service type.", 422, { errors: { type: "Choose a valid service type." } });

  const errors = validator(body);
  if (Object.keys(errors).length) return fail(Object.values(errors)[0], 422, { errors });

  try {
    await connectDB();
    if (body.type === "business") await createBusinessServiceInquiry(body);
    else await createEducationServiceInquiry(body);

    return json({ message: "Thank you. Your service request has been received." }, 201);
  } catch (error) {
    return serverError(error, "service-inquiry");
  }
}
