import { pool } from "../../config/db.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  parsePagination,
  buildPaginationMeta,
} from "../../utils/pagination.js";

export async function createProviderProfile(userId, payload) {
  const [existing] = await pool.execute(
    "SELECT id FROM providers WHERE user_id = ? LIMIT 1",
    [userId],
  );

  if (existing.length > 0) {
    throw new ApiError(
      409,
      "A provider profile already exists for this account.",
    );
  }

  const [result] = await pool.execute(
    `INSERT INTO providers (
       user_id, organization_name, provider_type, license_number, phone, email,
       address_line, area, city, state, pincode, latitude, longitude, opening_hours
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      payload.organization_name,
      payload.provider_type,
      payload.license_number ?? null,
      payload.phone,
      payload.email ?? null,
      payload.address_line,
      payload.area,
      payload.city,
      payload.state,
      payload.pincode,
      payload.latitude ?? null,
      payload.longitude ?? null,
      payload.opening_hours ?? null,
    ],
  );

  const [rows] = await pool.execute(
    "SELECT * FROM providers WHERE id = ? LIMIT 1",
    [result.insertId],
  );

  return rows[0];
}

export async function listProviders(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ["p.is_active = TRUE"];
  const values = [];

  if (query.city) {
    conditions.push("LOWER(p.city) LIKE ?");
    values.push(`%${query.city.toLowerCase()}%`);
  }

  if (query.area) {
    conditions.push("LOWER(p.area) LIKE ?");
    values.push(`%${query.area.toLowerCase()}%`);
  }

  if (query.provider_type) {
    conditions.push("p.provider_type = ?");
    values.push(query.provider_type);
  }

  if (query.verified === "true") {
    conditions.push("p.is_verified = TRUE");
  } else if (query.verified === "false") {
    conditions.push("p.is_verified = FALSE");
  }

  if (query.q) {
    conditions.push(
      "(LOWER(p.organization_name) LIKE ? OR LOWER(p.area) LIKE ? OR LOWER(p.city) LIKE ?)",
    );
    const term = `%${query.q.toLowerCase()}%`;
    values.push(term, term, term);
  }

  const whereClause = conditions.join(" AND ");

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM providers p WHERE ${whereClause}`,
    values,
  );

  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT p.id, p.organization_name, p.provider_type, p.license_number, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode,
            p.latitude, p.longitude, p.opening_hours, p.is_verified, p.created_at
     FROM providers p
     WHERE ${whereClause}
     ORDER BY p.is_verified DESC, p.organization_name ASC
     LIMIT ${limit} OFFSET ${offset}`,
    values,
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getProviderDetailsById(providerId) {
  const [providers] = await pool.execute(
    `SELECT id, user_id, organization_name, provider_type, license_number, phone, email,
            address_line, area, city, state, pincode, latitude, longitude,
            opening_hours, is_verified, is_active, created_at, updated_at
     FROM providers
     WHERE id = ? AND is_active = TRUE
     LIMIT 1`,
    [providerId],
  );

  if (providers.length === 0) {
    throw new ApiError(404, "Provider not found.");
  }

  const provider = providers[0];

  const [medicines] = await pool.execute(
    `SELECT pm.id AS inventory_id, m.id AS medicine_id, m.name, m.generic_name,
            m.manufacturer, m.category, m.dosage_form, m.strength, m.requires_prescription,
            pm.price, pm.stock_quantity, pm.is_available, pm.updated_at
     FROM provider_medicines pm
     INNER JOIN medicines m ON m.id = pm.medicine_id
     WHERE pm.provider_id = ?
     ORDER BY m.name ASC`,
    [providerId],
  );

  const [blood] = await pool.execute(
    `SELECT id, blood_group, component, units_available, price_per_unit,
            is_available, last_updated_at
     FROM blood_inventory
     WHERE provider_id = ?
     ORDER BY blood_group ASC, component ASC`,
    [providerId],
  );

  const [resources] = await pool.execute(
    `SELECT id, resource_name, resource_type, quantity_available, unit_price,
            description, is_available, updated_at
     FROM healthcare_resources
     WHERE provider_id = ?
     ORDER BY resource_name ASC`,
    [providerId],
  );

  return {
    ...provider,
    medicines,
    blood_inventory: blood,
    healthcare_resources: resources,
  };
}

export async function getMyProviderProfile(userId) {
  const [rows] = await pool.execute(
    `SELECT id, user_id, organization_name, provider_type, license_number, phone, email,
            address_line, area, city, state, pincode, latitude, longitude,
            opening_hours, is_verified, is_active, created_at, updated_at
     FROM providers
     WHERE user_id = ?
     LIMIT 1`,
    [userId],
  );

  if (rows.length === 0) {
    throw new ApiError(
      404,
      "Provider profile not found. Please complete your provider profile.",
    );
  }

  return rows[0];
}

export async function getProviderIdForUser(userId) {
  const [rows] = await pool.execute(
    "SELECT id FROM providers WHERE user_id = ? LIMIT 1",
    [userId],
  );

  if (rows.length === 0) {
    throw new ApiError(
      404,
      "You must create a provider profile before managing medicines, blood, or resources.",
    );
  }

  return rows[0].id;
}

export async function updateMyProviderProfile(userId, payload) {
  const providerId = await getProviderIdForUser(userId);
  const allowedFields = [
    "organization_name",
    "provider_type",
    "license_number",
    "phone",
    "email",
    "address_line",
    "area",
    "city",
    "state",
    "pincode",
    "latitude",
    "longitude",
    "opening_hours",
  ];

  const fields = [];
  const values = [];

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      fields.push(`${field} = ?`);
      values.push(payload[field]);
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, "No valid fields provided for update.");
  }

  values.push(providerId);

  await pool.execute(
    `UPDATE providers SET ${fields.join(", ")} WHERE id = ?`,
    values,
  );

  const [rows] = await pool.execute(
    "SELECT * FROM providers WHERE id = ? LIMIT 1",
    [providerId],
  );
  return rows[0];
}
