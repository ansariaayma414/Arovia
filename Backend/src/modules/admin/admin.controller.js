import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import {
  getPlatformStats,
  listAllUsers,
  setUserActiveStatus,
  listAllProvidersForAdmin,
  updateProviderModeration,
} from './admin.service.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await getPlatformStats();
  return sendResponse(res, 200, 'Platform statistics fetched successfully', stats);
});

export const getUsers = asyncHandler(async (req, res) => {
  const { items, meta } = await listAllUsers(req.query);
  return sendResponse(res, 200, 'Users fetched successfully', items, meta);
});

export const patchUserStatus = asyncHandler(async (req, res) => {
  const user = await setUserActiveStatus(req.params.id, req.body.is_active, req.user.id);
  return sendResponse(res, 200, 'User status updated successfully', user);
});

export const getProvidersAdmin = asyncHandler(async (req, res) => {
  const { items, meta } = await listAllProvidersForAdmin(req.query);
  return sendResponse(res, 200, 'Providers fetched successfully', items, meta);
});

export const patchProviderModeration = asyncHandler(async (req, res) => {
  const provider = await updateProviderModeration(req.params.id, req.body);
  return sendResponse(res, 200, 'Provider status updated successfully', provider);
});
