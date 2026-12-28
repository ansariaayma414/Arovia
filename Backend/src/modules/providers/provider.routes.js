import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  providerIdSchema,
  listProvidersQuerySchema,
  createProviderSchema,
  updateProviderSchema,
} from './provider.validation.js';
import {
  getProviders,
  getProviderById,
  getMeProvider,
  createMeProvider,
  updateMeProvider,
} from './provider.controller.js';

const providerRouter = Router();

// Protected provider self-management routes (declared before /:id)
providerRouter.get('/me/profile', authenticate, authorize('provider'), getMeProvider);
providerRouter.post(
  '/create',
  authenticate,
  authorize('provider'),
  validate(createProviderSchema),
  createMeProvider
);
providerRouter.patch(
  '/me/profile',
  authenticate,
  authorize('provider'),
  validate(updateProviderSchema),
  updateMeProvider
);

// Public discovery routes
providerRouter.get('/', validate(listProvidersQuerySchema, 'query'), getProviders);
providerRouter.get('/:id', validate(providerIdSchema, 'params'), getProviderById);

export default providerRouter;
