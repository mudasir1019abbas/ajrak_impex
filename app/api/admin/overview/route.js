import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { json, serverError } from "@/lib/http";
import { requireAdminApi } from "@/lib/adminApi";
import { getUserCount } from "@/models/User";

export async function GET() {
  await connection();
  try {
    const denied = await requireAdminApi();
    if (denied) return denied;
    await connectDB();

    const users = await getUserCount();

    return json({
      overview: {
        users,
      },
    });
  } catch (err) {
    return serverError(err, "admin overview");
  }
}
