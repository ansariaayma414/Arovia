import { z } from 'zod';

const providerTypeEnum = z.enum([
  'pharmacy',
  'blood_bank',
  'hospital',
  'clinic',
  'diagnostic_center',
]);

export const providerIdSchema = z.object({
  id: z.coerce.number().int().positive('Invalid provider ID'),
});

export const listProvidersQuerySchema = z.object({
  city: z.string().trim().max(100).optional(),
  area: z.string().trim().max(120).optional(),
  provider_type: providerTypeEnum.optional(),
  
  verified: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(160).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const createProviderSchema = z.object({
  organization_name: z.string().trim().min(2).max(160),
  provider_type: providerTypeEnum,
  license_number: z.string().trim().max(100).nullable().optional(),
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/, 'Please provide a valid phone number'),
  email: z.string().trim().toLowerCase().email().max(160).nullable().optional(),
  address_line: z.string().trim().min(5).max(255),
  area: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().regex(/^[0-9]{4,12}$/, 'Please provide a valid pincode'),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  opening_hours: z.string().trim().max(120).nullable().optional(),
});

export const updateProviderSchema = createProviderSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
