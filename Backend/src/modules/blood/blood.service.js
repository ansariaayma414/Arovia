import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { getProviderIdForUser } from '../providers/provider.service.js';

export async function listBloodAvailability(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ['p.is_active = TRUE'];
  const values = [];
  
  if (query.blood_group) {
    conditions.push('b.blood_group = ?');
    values.push(query.blood_group);
  }

  if (query.component) {
    conditions.push('b.component = ?');
    values.push(query.component);
  }

  if (query.city) {
    conditions.push('LOWER(p.city) LIKE ?');
    values.push(`%${query.city.toLowerCase()}%`);
  }

  if (query.area) {
    conditions.push('LOWER(p.area) LIKE ?');
    values.push(`%${query.area.toLowerCase()}%`);
  }

  if (query.available_only !== 'false') {
    conditions.push('b.is_available = TRUE AND b.units_available > 0');
  }

  const whereClause = conditions.join(' AND ');

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM blood_inventory b
     INNER JOIN providers p ON p.id = b.provider_id
     WHERE ${whereClause}`,
    values
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT b.id, b.blood_group, b.component, b.units_available, b.price_per_unit,
            b.is_available, b.last_updated_at,
            p.id AS provider_id, p.organization_name, p.provider_type, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode, p.latitude, p.longitude,
            p.opening_hours, p.is_verified
     FROM blood_inventory b
     INNER JOIN providers p ON p.id = b.provider_id
     WHERE ${whereClause}
     ORDER BY b.units_available DESC, p.is_verified DESC
     LIMIT ${limit} OFFSET ${offset}`,
    values
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getMyBloodInventory(userId) {
  const providerId = await getProviderIdForUser(userId);

  const [rows] = await pool.execute(
    `SELECT id, provider_id, blood_group, component, units_available,
            price_per_unit, is_available, last_updated_at, created_at
     FROM blood_inventory
     WHERE provider_id = ?
     ORDER BY blood_group ASC, component ASC`,
    [providerId]
  );

  return rows;
}

export async function upsertBloodStock(userId, payload) {
  const providerId = await getProviderIdForUser(userId);
  const isAvailable =
    payload.is_available !== undefined ? payload.is_available : payload.units_available > 0;

  await pool.execute(
    `INSERT INTO blood_inventory (provider_id, blood_group, component, units_available, price_per_unit, is_available)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       units_available = VALUES(units_available),
       price_per_unit = VALUES(price_per_unit),
       is_available = VALUES(is_available)`,
    [
      providerId,
      payload.blood_group,
      payload.component || 'whole_blood',
      payload.units_available,
      payload.price_per_unit ?? null,
      isAvailable,
    ]
  );

  const [rows] = await pool.execute(
    `SELECT * FROM blood_inventory
     WHERE provider_id = ? AND blood_group = ? AND component = ?
     LIMIT 1`,
    [providerId, payload.blood_group, payload.component || 'whole_blood']
  );

  return rows[0];
}

export async function updateBloodStock(userId, id, payload) {
  const providerId = await getProviderIdForUser(userId);
  const fields = [];
  const values = [];

  if (payload.units_available !== undefined) {
    fields.push('units_available = ?');
    values.push(payload.units_available);
  }
  if (payload.price_per_unit !== undefined) {
    fields.push('price_per_unit = ?');
    values.push(payload.price_per_unit);
  }
  if (payload.is_available !== undefined) {
    fields.push('is_available = ?');
    values.push(payload.is_available);
  }

  values.push(id, providerId);

  if(fields.length === 0){
    throw new ApiError(400,"Provide atleast one field to update")
  }
  const [result] = await pool.execute(
    `UPDATE blood_inventory SET ${fields.join(', ')} WHERE id = ? AND provider_id = ?`,
    values
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Blood inventory record not found for your provider account.');
  }

  const [rows] = await pool.execute('SELECT * FROM blood_inventory WHERE id = ? LIMIT 1', [id]);
  return rows[0];
}

export async function deleteBloodStock(userId, id) {
  const providerId = await getProviderIdForUser(userId);

  const [result] = await pool.execute(
    'DELETE FROM blood_inventory WHERE id = ? AND provider_id = ?',
    [id, providerId]
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Blood inventory record not found for your provider account.');
  }

  return { deleted: true, id };
}
