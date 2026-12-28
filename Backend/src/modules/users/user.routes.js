import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  updateProfileSchema,
  changePasswordSchema,
  providerIdParamSchema,
} from './user.validation.js';
import {
  updateMe,
  updatePassword,
  listSavedProviders,
  addSavedProvider,
  deleteSavedProvider,
} from './user.controller.js';

const router = Router();

router.use(authenticate);

router.patch('/me', validate(updateProfileSchema), updateMe);
router.patch('/me/password', validate(changePasswordSchema), updatePassword);

router.get('/me/saved-providers', listSavedProviders);
router.post(
  '/me/saved-providers/:providerId',
  validate(providerIdParamSchema, 'params'),
  addSavedProvider
);
router.delete(
  '/me/saved-providers/:providerId',
  validate(providerIdParamSchema, 'params'),
  deleteSavedProvider
);

export default router;
