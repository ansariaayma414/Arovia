import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  medicineIdParamSchema,
  inventoryIdParamSchema,
  listMedicinesQuerySchema,
  createMedicineSchema,
  upsertInventorySchema,
  updateInventorySchema,
} from './medicine.validation.js';
import {
  getMedicines,
  getMedicineById,
  createMedicine,
  getMyInventory,
  upsertMyInventory,
  patchMyInventory,
  removeMyInventory,
} from './medicine.controller.js';

const router = Router();

// Provider inventory routes (declared before /:id)
router.get('/inventory/me', authenticate, authorize('provider'), getMyInventory);
router.post(
  '/inventory',
  authenticate,
  authorize('provider'),
  validate(upsertInventorySchema),
  upsertMyInventory
);
router.patch(
  '/inventory/:inventoryId',
  authenticate,
  authorize('provider'),
  validate(inventoryIdParamSchema, 'params'),
  validate(updateInventorySchema),
  patchMyInventory
);
router.delete(
  '/inventory/:inventoryId',
  authenticate,
  authorize('provider'),
  validate(inventoryIdParamSchema, 'params'),
  removeMyInventory
);

// Master catalog routes
router.get('/', validate(listMedicinesQuerySchema, 'query'), getMedicines);
router.post(
  '/',
  authenticate,
  authorize('admin', 'provider'),
  validate(createMedicineSchema),
  createMedicine
);
router.get('/:id', validate(medicineIdParamSchema, 'params'), getMedicineById);

export default router;
