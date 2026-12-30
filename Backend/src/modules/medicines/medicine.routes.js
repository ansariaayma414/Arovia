import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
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

const medicineRouter = Router();

// Provider inventory routes (declared before /:id)
medicineRouter.get('/inventory/me', authenticate, authorize('provider'), getMyInventory);
medicineRouter.post(
  '/inventory',
  authenticate,
  authorize('provider'),
  validate(upsertInventorySchema),
  upsertMyInventory
);
medicineRouter.patch(
  '/inventory/:inventoryId',
  authenticate,
  authorize('provider'),
  validate(inventoryIdParamSchema, 'params'),
  validate(updateInventorySchema),
  patchMyInventory
);
medicineRouter.delete(
  '/inventory/:inventoryId',
  authenticate,
  authorize('provider'),
  validate(inventoryIdParamSchema, 'params'),
  removeMyInventory
);

// Master catalog routes
medicineRouter.get('/', validate(listMedicinesQuerySchema, 'query'), getMedicines);
medicineRouter.post(
  '/',
  authenticate,
  authorize('admin', 'provider'),
  validate(createMedicineSchema),
  createMedicine
);
medicineRouter.get('/:id', validate(medicineIdParamSchema, 'params'), getMedicineById);

export default medicineRouter;
