import { z } from 'zod';

const dosageFormEnum = z.enum([
  'tablet',
  'capsule',
  'syrup',
  'injection',
  'ointment',
  'drops',
  'inhaler',
  'other',
]);

export const medicineIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid medicine ID'),
});

export const inventoryIdParamSchema = z.object({
  inventoryId: z.coerce.number().int().positive('Invalid inventory ID'),
});

export const listMedicinesQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  category: z.string().trim().max(100).optional(),
  dosage_form: dosageFormEnum.optional(),
  requires_prescription: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const createMedicineSchema = z.object({
  name: z.string().trim().min(2).max(160),
  generic_name: z.string().trim().max(160).nullable().optional(),
  manufacturer: z.string().trim().max(140).nullable().optional(),
  category: z.string().trim().max(100).nullable().optional(),
  dosage_form: dosageFormEnum.default('tablet'),
  strength: z.string().trim().max(60).nullable().optional(),
  requires_prescription: z.boolean().default(false),
  description: z.string().trim().max(1000).nullable().optional(),
});

export const upsertInventorySchema = z
  .object({
    medicine_id: z.coerce.number().int().positive().optional(),
    medicine: createMedicineSchema.optional(),
    price: z.coerce.number().min(0, 'Price cannot be negative'),
    stock_quantity: z.coerce.number().int().min(0, 'Stock quantity cannot be negative'),
    is_available: z.boolean().optional(),
  })
  .refine((data) => data.medicine_id || data.medicine, {
    message: 'Either medicine_id or a medicine object must be provided',
  });

export const updateInventorySchema = z
  .object({
    price: z.coerce.number().min(0, 'Price cannot be negative').optional(),
    stock_quantity: z.coerce.number().int().min(0, 'Stock quantity cannot be negative').optional(),
    is_available: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field (price, stock_quantity, or is_available) must be provided',
  });
