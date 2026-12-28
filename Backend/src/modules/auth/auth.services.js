import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

const SALT_ROUNDS = 10;

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    is_active: Boolean(user.is_active),
    created_at: user.created_at,
  };
}

export async function registerUser({ full_name, email, password, phone = null, role = 'customer' }) {
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (existing.length > 0) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const [result] = await pool.execute(
    `INSERT INTO users (full_name, email, password_hash, phone, role, is_active)
     VALUES (?, ?, ?, ?, ?, TRUE)`,
    [full_name, email, passwordHash, phone, role]
  );

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, phone, role, is_active, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [result.insertId]
  );

  const user = sanitizeUser(rows[0]);
  const token = signAccessToken(user);

  return { user, token };
}

export async function loginUser({ email, password }) {
  const [rows] = await pool.execute(
    `SELECT id, full_name, email, password_hash, phone, role, is_active, created_at
     FROM users WHERE email = ? LIMIT 1`,
    [email]
  );

  if (rows.length === 0) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const foundUser = rows[0];

  if (!foundUser.is_active) {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  const isPasswordMatch = await bcrypt.compare(password, foundUser.password_hash);
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const user = sanitizeUser(foundUser);
  const token = signAccessToken(user);

  // Attach provider profile id if user is a provider
  let providerProfile = null;
  if (user.role === 'provider') {
    const [providers] = await pool.execute(
      `SELECT id, organization_name, provider_type, area, city, is_verified, is_active
       FROM providers WHERE user_id = ? LIMIT 1`,
      [user.id]
    );
    providerProfile = providers[0] || null;
  }

  return { user, providerProfile, token };
}

export async function getCurrentUserProfile(userId) {

  const [rows] = await pool.execute(
    `SELECT id, full_name, email, phone, role, is_active, created_at
     FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );

  if (rows.length === 0) {
    throw new ApiError(404, 'User not found.');
  }

  const user = sanitizeUser(rows[0]);
  let providerProfile = null;

  if (user.role === 'provider') {
    const [providers] = await pool.execute(
      `SELECT id, organization_name, provider_type, license_number, phone, email,
              address_line, area, city, state, pincode, latitude, longitude,
              opening_hours, is_verified, is_active, created_at, updated_at
       FROM providers WHERE user_id = ? LIMIT 1`,
      [user.id]
    );
    providerProfile = providers[0] || null;
  }

  return { user, providerProfile };
}
