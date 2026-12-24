import { z } from "zod";

export const signupValidation = z.object({
  full_name: z
    .string({ required_error: "Full name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name cannot exceed 120 characters"),

  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address")
    .max(150, "Email cannot exceed 150 characters"),

  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,20}$/, "Please provide a valid phone number")
    .optional(),

  password: z
    .string({ required_error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password cannot exceed 72 characters"),
});
