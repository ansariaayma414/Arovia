import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid ID'),
});

export const listUsersQuerySchema = z.object({
  role: z.enum(['customer', 'provider', 'admin']).optional(),
  is_active: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(160).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const updateUserStatusSchema = z.object({
  is_active: z.boolean(),
});

export const listAdminProvidersQuerySchema = z.object({
  is_verified: z.enum(['true', 'false']).optional(),
  is_active: z.enum(['true', 'false']).optional(),
  provider_type: z
    .enum(['pharmacy', 'blood_bank', 'hospital', 'clinic', 'diagnostic_center'])
    .optional(),
  q: z.string().trim().max(160).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const updateProviderModerationSchema = z
  .object({
    is_verified: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide is_verified and/or is_active',
  });
