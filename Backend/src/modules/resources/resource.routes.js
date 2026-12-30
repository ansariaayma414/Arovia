import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  resourceIdParamSchema,
  listResourcesQuerySchema,
  createResourceSchema,
  updateResourceSchema,
} from './resource.validation.js';
import {
  getResources,
  getResourceById,
  getMyResources,
  addResource,
  patchResource,
  removeResource,
} from './resource.controller.js';

const resourceRouter = Router();

// Protected provider routes (declared before /:id)
resourceRouter.get('/me', authenticate, authorize('provider'), getMyResources);
resourceRouter.post(
  '/',
  authenticate,
  authorize('provider'),
  validate(createResourceSchema),
  addResource
);
resourceRouter.patch(
  '/:id',
  authenticate,
  authorize('provider'),
  validate(resourceIdParamSchema, 'params'),
  validate(updateResourceSchema),
  patchResource
);
resourceRouter.delete(
  '/:id',
  authenticate,
  authorize('provider'),
  validate(resourceIdParamSchema, 'params'),
  removeResource
);

// Public discovery routes
resourceRouter.get('/', validate(listResourcesQuerySchema, 'query'), getResources);
resourceRouter.get('/:id', validate(resourceIdParamSchema, 'params'), getResourceById);

export default resourceRouter;
