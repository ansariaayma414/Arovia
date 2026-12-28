import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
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

const adminRouter = Router();

adminRouter.use(authenticate, authorize('admin'));

adminRouter.get('/stats', getStats);

adminRouter.get('/users', validate(listUsersQuerySchema, 'query'), getUsers);
adminRouter.patch(
  '/users/:id/status',
  validate(idParamSchema, 'params'),
  validate(updateUserStatusSchema),
  patchUserStatus
);

adminRouter.get(
  '/providers',
  validate(listAdminProvidersQuerySchema, 'query'),
  getProvidersAdmin
);
adminRouter.patch(
  '/providers/:id/moderation',
  validate(idParamSchema, 'params'),
  validate(updateProviderModerationSchema),
  patchProviderModeration
);

export default adminRouter;
