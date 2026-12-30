import { z } from 'zod';

const resourceTypeEnum = z.enum([
  'oxygen',
  'icu_bed',
  'general_bed',
  'ambulance',
  'ventilator',
  'diagnostic',
  'equipment',
  'other',
]);

export const resourceIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid resource ID'),
});

export const listResourcesQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  resource_type: resourceTypeEnum.optional(),
  city: z.string().trim().max(100).optional(),
  area: z.string().trim().max(120).optional(),
  available_only: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const createResourceSchema = z.object({
  resource_name: z.string().trim().min(2).max(160),
  resource_type: resourceTypeEnum,
  quantity_available: z.coerce.number().int().min(0, 'Quantity cannot be negative'),
  unit_price: z.coerce.number().min(0, 'Unit price cannot be negative').nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  is_available: z.boolean().optional(),
});

export const updateResourceSchema = createResourceSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
