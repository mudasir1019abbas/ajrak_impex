import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { guardAdminApi } from "@/lib/adminRoute";
import { json, fail, serverError } from "@/lib/http";
import { pagination, mediaType } from "@/lib/cmsValidation";
import { listMedia, findByHash, createMedia, referenceCount, deleteMedia } from "@/models/Media";
import { getAdminUser } from "@/lib/admin";
import sharp from "sharp";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function GET(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const { search, limit, offset, page } = pagination(request.nextUrl.searchParams);
    const type = mediaType(request.nextUrl.searchParams.get("type")) || "";
    const result = await listMedia({ search, type, limit, offset });
    return json({ ...result, page, limit });
  } catch (error) {
    return serverError(error, "list media");
  }
}

export async function POST(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const form = await request.formData();
    const file = form.get("file");
    const type = mediaType(form.get("type")) || "blog";
    if (!file || typeof file.arrayBuffer !== "function") return fail("Choose an image to upload.");
    if (!ALLOWED.has(file.type)) return fail("Only JPG, PNG, WebP, and GIF images are allowed.");
    if (file.size > MAX_BYTES) return fail("Images must be 5 MB or smaller.");

    const buffer = Buffer.from(await file.arrayBuffer());
    let metadata;
    try {
      metadata = await sharp(buffer).metadata();
    } catch {
      return fail("The uploaded file is not a valid image.");
    }
    const hash = createHash("sha256").update(buffer).digest("hex");
    const duplicate = await findByHash(hash, type);
    if (duplicate) return json({ media: duplicate, duplicate: true });

    const admin = await getAdminUser();
    const name = `${randomUUID()}.${ALLOWED.get(file.type)}`;
    const relativeDir = path.posix.join("uploads", type);
    const absoluteDir = path.join(process.cwd(), "public", relativeDir);
    await mkdir(absoluteDir, { recursive: true });
    await writeFile(path.join(absoluteDir, name), buffer);

    try {
      const media = await createMedia({
        name: file.name?.slice(0, 255) || name,
        path: `/${path.posix.join(relativeDir, name)}`,
        type,
        mime: file.type,
        size: file.size,
        width: metadata.width,
        height: metadata.height,
        hash,
        uploadedBy: admin?.id,
      });
      return json({ media }, 201);
    } catch (error) {
      await unlink(path.join(absoluteDir, name)).catch(() => {});
      throw error;
    }
  } catch (error) {
    return serverError(error, "upload media");
  }
}

export async function DELETE(request) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) return fail("Invalid media item.", 400);
    const item = await listMediaById(id);
    if (!item) return fail("Media item not found.", 404);
    if (await referenceCount(item.path)) return fail("This image is still used by published content.", 409);
    await deleteMedia(id);
    const absolute = path.join(process.cwd(), "public", item.path.replace(/^\//, ""));
    await unlink(absolute).catch(() => {});
    return json({ ok: true });
  } catch (error) {
    return serverError(error, "delete media");
  }
}

async function listMediaById(id) {
  const { getMedia } = await import("@/models/Media");
  return getMedia(id);
}
