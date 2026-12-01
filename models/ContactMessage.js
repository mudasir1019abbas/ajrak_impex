import { query } from "@/lib/db";

export async function createContactMessage({
  name,
  email,
  phone,
  subject,
  message,
  user,
}) {
  await query(
    "INSERT INTO `contactMessages` (name, email, phone, subject, message, user_id) VALUES (?, ?, ?, ?, ?, ?)",
    [name, email ?? null, phone ?? null, subject, message, user ?? null]
  );
}
