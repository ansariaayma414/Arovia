import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import {
  idParamSchema,
  listUsersQuerySchema,
  updateUserStatusSchema,
  listAdminProvidersQuerySchema,
  updateProviderModerationSchema,
} from './admin.validation.js';
import {
  getStats,
  getUsers,
  patchUserStatus,
  getProvidersAdmin,
  patchProviderModeration,
} from './admin.controller.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', getStats);

router.get('/users', validate(listUsersQuerySchema, 'query'), getUsers);
router.patch(
  '/users/:id/status',
  validate(idParamSchema, 'params'),
  validate(updateUserStatusSchema),
  patchUserStatus
);

router.get(
  '/providers',
  validate(listAdminProvidersQuerySchema, 'query'),
  getProvidersAdmin
);
router.patch(
  '/providers/:id/moderation',
  validate(idParamSchema, 'params'),
  validate(updateProviderModerationSchema),
  patchProviderModeration
);

export default router;
