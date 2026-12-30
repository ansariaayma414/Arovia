import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import {
  listHealthcareResources,
  getHealthcareResourceById,
  getMyHealthcareResources,
  createHealthcareResource,
  updateHealthcareResource,
  deleteHealthcareResource,
} from './resource.service.js';

export const getResources = asyncHandler(async (req, res) => {
  const { items, meta } = await listHealthcareResources(req.query);
  return sendResponse(res, 200, 'Healthcare resources fetched successfully', items, meta);
});

export const getResourceById = asyncHandler(async (req, res) => {
  const resource = await getHealthcareResourceById(req.params.id);
  return sendResponse(res, 200, 'Healthcare resource fetched successfully', resource);
});

export const getMyResources = asyncHandler(async (req, res) => {
  const items = await getMyHealthcareResources(req.user.id);
  return sendResponse(res, 200, 'Provider healthcare resources fetched successfully', items);
});

export const addResource = asyncHandler(async (req, res) => {
  const resource = await createHealthcareResource(req.user.id, req.body);
  return sendResponse(res, 201, 'Healthcare resource created successfully', resource);
});

export const patchResource = asyncHandler(async (req, res) => {
  const resource = await updateHealthcareResource(req.user.id, req.params.id, req.body);
  return sendResponse(res, 200, 'Healthcare resource updated successfully', resource);
});

export const removeResource = asyncHandler(async (req, res) => {
  const result = await deleteHealthcareResource(req.user.id, req.params.id);
  return sendResponse(res, 200, 'Healthcare resource deleted', result);
});
