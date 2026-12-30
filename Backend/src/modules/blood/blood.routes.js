import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  bloodIdParamSchema,
  listBloodQuerySchema,
  upsertBloodSchema,
  updateBloodSchema,
} from './blood.validation.js';
import {
  getBloodList,
  getMyBlood,
  saveBloodStock,
  patchBloodStock,
  removeBloodStock,
} from './blood.controller.js';

const bloodRouter = Router();

// Protected provider routes
bloodRouter.get('/me', authenticate, authorize('provider'), getMyBlood);
bloodRouter.post(
  '/',
  authenticate,
  authorize('provider'),
  validate(upsertBloodSchema),
  saveBloodStock
);
bloodRouter.patch(
  '/:id',
  authenticate,
  authorize('provider'),
  validate(bloodIdParamSchema, 'params'),
  validate(updateBloodSchema),
  patchBloodStock
);
bloodRouter.delete(
  '/:id',
  authenticate,
  authorize('provider'),
  validate(bloodIdParamSchema, 'params'),
  removeBloodStock
);

// Public blood discovery route
bloodRouter.get('/', validate(listBloodQuerySchema, 'query'), getBloodList);

export default bloodRouter;
