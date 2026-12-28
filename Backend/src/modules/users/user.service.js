import bcrypt from 'bcryptjs';
import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';

const SALT_ROUNDS = 10;

export async function updateUserProfile(userId, payload) {
  const fields = [];
  const values = [];

  if (payload.full_name !== undefined) {
    fields.push('full_name = ?');
    values.push(payload.full_name);
  }

  if (payload.phone !== undefined) {
    fields.push('phone = ?');
    values.push(payload.phone);
  }

  values.push(userId);

  const [result] = await pool.execute(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'User not found.');
  }

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, phone, role, is_active, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );

  return rows[0];
}

export async function changeUserPassword(userId, { current_password, new_password }) {
  const [rows] = await pool.execute(
    'SELECT id, password_hash FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (rows.length === 0) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await bcrypt.compare(current_password, rows[0].password_hash);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  if (current_password === new_password) {
    throw new ApiError(400, 'New password must be different from your current password.');
  }

  const newHash = await bcrypt.hash(new_password, SALT_ROUNDS);
  await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId]);

  return { updated: true };
}

export async function getSavedProviders(userId, query = {}) {
  const { page, limit, offset } = parsePagination(query);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM saved_providers sp
     INNER JOIN providers p ON p.id = sp.provider_id
     WHERE sp.user_id = ? AND p.is_active = TRUE`,
    [userId]
  );
  const total = countRows[0].total;

  const [rows] = await pool.execute(
    `SELECT p.id, p.organization_name, p.provider_type, p.phone, p.email,
            p.address_line, p.area, p.city, p.state, p.pincode,
            p.latitude, p.longitude, p.opening_hours, p.is_verified,
            sp.created_at AS saved_at
     FROM saved_providers sp
     INNER JOIN providers p ON p.id = sp.provider_id
     WHERE sp.user_id = ? AND p.is_active = TRUE
     ORDER BY sp.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    [userId]
  );

  return {
    items: rows,
    meta: buildPaginationMeta({ page, limit, total }),
  };
}

export async function saveProvider(userId, providerId) {
  const [providers] = await pool.execute(
    'SELECT id FROM providers WHERE id = ? AND is_active = TRUE LIMIT 1',
    [providerId]
  );

  if (providers.length === 0) {
    throw new ApiError(404, 'Provider not found.');
  }

  await pool.execute(
    'INSERT IGNORE INTO saved_providers (user_id, provider_id) VALUES (?, ?)',
    [userId, providerId]
  );

  return { provider_id: providerId, saved: true };
}

export async function removeSavedProvider(userId, providerId) {
  const [result] = await pool.execute(
    'DELETE FROM saved_providers WHERE user_id = ? AND provider_id = ?',
    [userId, providerId]
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, 'Provider was not found in your saved list.');
  }

  return { provider_id: providerId, saved: false };
}
