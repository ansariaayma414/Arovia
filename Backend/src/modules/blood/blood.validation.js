import { z } from 'zod';

const bloodGroupEnum = z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    {error:"Please enter a valid blood group"}
);
const componentEnum = z.enum(['whole_blood', 'plasma', 'platelets', 'rbc']);


export const bloodIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid blood inventory ID'),
});

export const listBloodQuerySchema = z.object({
  blood_group: bloodGroupEnum.optional(),
  component: componentEnum.optional(),
  city: z.string().trim().max(100).optional(),
  area: z.string().trim().max(120).optional(),
  available_only: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const upsertBloodSchema = z.object({
  blood_group: bloodGroupEnum,
  component: componentEnum.default('whole_blood'),
  units_available: z.coerce.number().int().min(0, 'Units cannot be negative'),
  price_per_unit: z.coerce.number().min(0, 'Price cannot be negative').nullable().optional(),
  is_available: z.boolean().optional(),
});

export const updateBloodSchema = z
  .object({
    units_available: z.coerce.number().int().min(0, 'Units cannot be negative').optional(),
    price_per_unit: z.coerce.number().min(0, 'Price cannot be negative').nullable().optional(),
    is_available: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
