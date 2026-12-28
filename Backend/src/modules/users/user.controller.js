import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import {
  updateUserProfile,
  changeUserPassword,
  getSavedProviders,
  saveProvider,
  removeSavedProvider,
} from './user.service.js';

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user.id, req.body);
  return sendResponse(res, 200, 'Profile updated successfully', user);
});

export const updatePassword = asyncHandler(async (req, res) => {
  await changeUserPassword(req.user.id, req.body);
  return sendResponse(res, 200, 'Password changed successfully');
});

export const listSavedProviders = asyncHandler(async (req, res) => {
  const { items, meta } = await getSavedProviders(req.user.id, req.query);
  return sendResponse(res, 200, 'Saved providers fetched successfully', items, meta);
});

export const addSavedProvider = asyncHandler(async (req, res) => {
  const result = await saveProvider(req.user.id, req.params.providerId);
  return sendResponse(res, 201, 'Provider saved successfully', result);
});

export const deleteSavedProvider = asyncHandler(async (req, res) => {
  const result = await removeSavedProvider(req.user.id, req.params.providerId);
  return sendResponse(res, 200, 'Provider removed from saved list', result);
});
