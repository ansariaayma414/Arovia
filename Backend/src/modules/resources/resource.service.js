import { pool } from "../../config/db.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  parsePagination,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { getProviderIdForUser } from "../providers/provider.service.js";

export async function listHealthcareResources(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ["p.is_active = TRUE"];
  const values = [];

  if (query.q) {
    conditions.push(
      '(LOWER(r.resource_name) LIKE ? OR LOWER(COALESCE(r.description, "")) LIKE ?)',
    );
    const term = `%${query.q.toLowerCase()}%`;
    values.push(term, term);
  }

  if (query.resource_type) {
    conditions.push("r.resource_type = ?");
    values.push(query.resource_type);
  }

  if (query.city) {
    conditions.push("LOWER(p.city) LIKE ?");
    values.push(`%${query.city.toLowerCase()}%`);
  }

  if (query.area) {
    conditions.push("LOWER(p.area) LIKE ?");
    values.push(`%${query.area.toLowerCase()}%`);
  }

  if (query.available_only !== "false") {
    conditions.push("r.is_available = TRUE AND r.quantity_available > 0");
  }

  const whereClause = conditions.join(" AND ");

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM healthcare_resources r
     INNER JOIN providers p ON p.id = r.provider_id
     WHERE ${whereClause}`,
    values,
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT r.id, r.resource_name, r.resource_type, r.quantity_available, r.unit_price,
            r.description, r.is_available, r.updated_at,
            p.id AS provider_id, p.organization_name, p.provider_type, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode, p.latitude, p.longitude,
            p.opening_hours, p.is_verified
     FROM healthcare_resources r
     INNER JOIN providers p ON p.id = r.provider_id
     WHERE ${whereClause}
     ORDER BY r.quantity_available DESC, r.resource_name ASC
     LIMIT ${limit} OFFSET ${offset}`,
    values,
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getHealthcareResourceById(id) {
  const [rows] = await pool.execute(
    `SELECT r.id, r.resource_name, r.resource_type, r.quantity_available, r.unit_price,
            r.description, r.is_available, r.created_at, r.updated_at,
            p.id AS provider_id, p.organization_name, p.provider_type, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode, p.latitude, p.longitude,
            p.opening_hours, p.is_verified
     FROM healthcare_resources r
     INNER JOIN providers p ON p.id = r.provider_id
     WHERE r.id = ? AND p.is_active = TRUE
     LIMIT 1`,
    [id],
  );

  if (rows.length === 0) {
    throw new ApiError(404, "Healthcare resource not found.");
  }

  return rows[0];
}

export async function getMyHealthcareResources(userId) {
  const providerId = await getProviderIdForUser(userId);

  const [rows] = await pool.execute(
    `SELECT id, provider_id, resource_name, resource_type, quantity_available,
            unit_price, description, is_available, created_at, updated_at
     FROM healthcare_resources
     WHERE provider_id = ?
     ORDER BY resource_name ASC`,
    [providerId],
  );

  return rows;
}

export async function createHealthcareResource(userId, payload) {
  const providerId = await getProviderIdForUser(userId);
  const isAvailable =
    payload.is_available !== undefined
      ? payload.is_available
      : payload.quantity_available > 0;

  const [result] = await pool.execute(
    `INSERT INTO healthcare_resources (
       provider_id, resource_name, resource_type, quantity_available,
       unit_price, description, is_available
     ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      providerId,
      payload.resource_name,
      payload.resource_type,
      payload.quantity_available,
      payload.unit_price ?? null,
      payload.description ?? null,
      isAvailable,
    ],
  );

  const [rows] = await pool.execute(
    "SELECT * FROM healthcare_resources WHERE id = ? LIMIT 1",
    [result.insertId],
  );

  return rows[0];
}

export async function updateHealthcareResource(userId, id, payload) {
  const providerId = await getProviderIdForUser(userId);
  const allowedFields = [
    "resource_name",
    "resource_type",
    "quantity_available",
    "unit_price",
    "description",
    "is_available",
  ];

  const fields = [];
  const values = [];

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      fields.push(`${field} = ?`);
      values.push(payload[field]);
    }
  }

  values.push(id, providerId);

  const [result] = await pool.execute(
    `UPDATE healthcare_resources SET ${fields.join(", ")} WHERE id = ? AND provider_id = ?`,
    values,
  );

  if (result.affectedRows === 0) {
    throw new ApiError(
      404,
      "Healthcare resource not found for your provider account.",
    );
  }

  const [rows] = await pool.execute(
    "SELECT * FROM healthcare_resources WHERE id = ? LIMIT 1",
    [id],
  );

  return rows[0];
}

export async function deleteHealthcareResource(userId, id) {
  const providerId = await getProviderIdForUser(userId);

  const [result] = await pool.execute(
    "DELETE FROM healthcare_resources WHERE id = ? AND provider_id = ?",
    [id, providerId],
  );

  if (result.affectedRows === 0) {
    throw new ApiError(
      404,
      "Healthcare resource not found for your provider account.",
    );
  }

  return { deleted: true, id };
}
