import { signupValidation } from "./signup.validation.js";
import { pool } from "../../config/db.js";
import bcrypt from "bcrypt";
import { AppError } from "../../utils/AppError.js";
export async function signupServices({ full_name, email, phone, password }) {
  try {
    const validation = signupValidation.safeParse({
      full_name,
      email,
      password,
      phone,
    });

    if (!validation.success) {
      throw new AppError("Validation failed", 400);
    }

    const data = validation.data;

    const [existingUser] = await pool.execute(
      "SELECT id from users WHERE email = ?",
      [email],
    );

    if (existingUser.length > 0) {
      throw new AppError("Email already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      `INSERT INTO users (full_name,email,phone,password_hash) 
        VALUES (?,?,?,?)`,
      [data.full_name, data.email, data.phone ?? null, hashedPassword],
    );
    return {
      id: result.insertId,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone ?? null,
      role: "USER",
    };
  } catch (error) {
    console.error("Signup error", error);
    if (error instanceof Error && error.name === INVALID_CREDENTIALS) {
      throw new Error("Invalid credentials");
    }
  }
}
