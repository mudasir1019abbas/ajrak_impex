import { connectDB, query } from "@/lib/db";

function mapBanner(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    image: row.image,
    buttonText: row.button_text,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listServiceBanners({ publishedOnly = false } = {}) {
  await connectDB();
  const rows = await query(
    `SELECT id, title, description, image, button_text, status, created_at, updated_at
     FROM service_banners ${publishedOnly ? "WHERE status = 'published'" : ""}
     ORDER BY id DESC`
  );
  return rows.map(mapBanner);
}

export async function createServiceBanner(banner) {
  const result = await query(
    `INSERT INTO service_banners (title, description, image, button_text, status)
     VALUES (?, ?, ?, ?, ?)`,
    [banner.title, banner.description, banner.image, banner.buttonText, banner.status]
  );
  const rows = await query(
    `SELECT id, title, description, image, button_text, status, created_at, updated_at
     FROM service_banners WHERE id = ?`,
    [result.insertId]
  );
  return mapBanner(rows[0]);
}

export async function updateServiceBanner(id, banner) {
  await query(
    `UPDATE service_banners
     SET title = ?, description = ?, image = ?, button_text = ?, status = ?
     WHERE id = ?`,
    [banner.title, banner.description, banner.image, banner.buttonText, banner.status, id]
  );
  const rows = await query(
    `SELECT id, title, description, image, button_text, status, created_at, updated_at
     FROM service_banners WHERE id = ?`,
    [id]
  );
  return rows[0] ? mapBanner(rows[0]) : null;
}

export async function deleteServiceBanner(id) {
  await query("DELETE FROM service_banners WHERE id = ?", [id]);
}

export function parseServiceBannerId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
