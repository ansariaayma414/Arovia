import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';

export async function getPlatformStats() {
  const [[users]] = await pool.execute(`
    SELECT
      COUNT(*) AS total_users,
      SUM(role = 'customer') AS total_customers,
      SUM(role = 'provider') AS total_provider_accounts,
      SUM(is_active = TRUE) AS active_users
    FROM users
  `);

  const [[providers]] = await pool.execute(`
    SELECT
      COUNT(*) AS total_providers,
      SUM(is_verified = TRUE) AS verified_providers,
      SUM(is_verified = FALSE) AS pending_verification,
      SUM(is_active = TRUE) AS active_providers
    FROM providers
  `);

  const [[inventory]] = await pool.execute(`
    SELECT
      (SELECT COUNT(*) FROM medicines) AS total_catalog_medicines,
      (SELECT COUNT(*) FROM provider_medicines WHERE is_available = TRUE AND stock_quantity > 0) AS active_medicine_listings,
      (SELECT COALESCE(SUM(units_available), 0) FROM blood_inventory WHERE is_available = TRUE) AS total_blood_units,
      (SELECT COUNT(*) FROM healthcare_resources WHERE is_available = TRUE AND quantity_available > 0) AS active_healthcare_resources
  `);

  return { users, providers, inventory };
}

export async function listAllUsers(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ['1 = 1'];
  const values = [];

  if (query.role) {
    conditions.push('role = ?');
    values.push(query.role);
  }

  if (query.is_active === 'true') {
    conditions.push('is_active = TRUE');
  } else if (query.is_active === 'false') {
    conditions.push('is_active = FALSE');
  }

  if (query.q) {
    conditions.push('(LOWER(full_name) LIKE ? OR LOWER(email) LIKE ?)');
    const term = `%${query.q.toLowerCase()}%`;
    values.push(term, term);
  }

  const whereClause = conditions.join(' AND ');

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM users WHERE ${whereClause}`,
    values
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, phone, role, is_active, created_at, updated_at
     FROM users
     WHERE ${whereClause}
     ORDER BY created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    values
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function setUserActiveStatus(targetUserId, isActive, currentAdminId) {
  if (targetUserId === currentAdminId && !isActive) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }

  const [result] = await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [
    isActive,
    targetUserId,
  ]);

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'User not found.');
  }

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, phone, role, is_active, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [targetUserId]
  );

  return rows[0];
}

export async function listAllProvidersForAdmin(query = {}) {
  const { page, limit, offset } = parsePagination(query);
  const conditions = ['1 = 1'];
  const values = [];

  if (query.is_verified === 'true') {
    conditions.push('p.is_verified = TRUE');
  } else if (query.is_verified === 'false') {
    conditions.push('p.is_verified = FALSE');
  }

  if (query.is_active === 'true') {
    conditions.push('p.is_active = TRUE');
  } else if (query.is_active === 'false') {
    conditions.push('p.is_active = FALSE');
  }

  if (query.provider_type) {
    conditions.push('p.provider_type = ?');
    values.push(query.provider_type);
  }

  if (query.q) {
    conditions.push('(LOWER(p.organization_name) LIKE ? OR LOWER(p.area) LIKE ? OR LOWER(p.city) LIKE ?)');
    const term = `%${query.q.toLowerCase()}%`;
    values.push(term, term, term);
  }

  const whereClause = conditions.join(' AND ');

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM providers p WHERE ${whereClause}`,
    values
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT p.*, u.full_name AS owner_name, u.email AS owner_email
     FROM providers p
     INNER JOIN users u ON u.id = p.user_id
     WHERE ${whereClause}
     ORDER BY p.is_verified ASC, p.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    values
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function updateProviderModeration(providerId, payload) {
  const fields = [];
  const values = [];

  if (payload.is_verified !== undefined) {
    fields.push('is_verified = ?');
    values.push(payload.is_verified);
  }

  if (payload.is_active !== undefined) {
    fields.push('is_active = ?');
    values.push(payload.is_active);
  }

  values.push(providerId);

  const [result] = await pool.execute(
    `UPDATE providers SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Provider not found.');
  }

  const [rows] = await pool.execute('SELECT * FROM providers WHERE id = ? LIMIT 1', [providerId]);
  return rows[0];
}
