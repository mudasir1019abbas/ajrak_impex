import "server-only";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi } from "@/lib/adminApi";

// Every admin API must opt out of prerendering and re-check the admin cookie on the server.
export async function guardAdminApi() {
  await connection();
  const denied = await requireAdminApi();
  if (denied) return denied;
  await connectDB();
  return null;
}
