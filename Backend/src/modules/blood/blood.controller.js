import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import {
  listBloodAvailability,
  getMyBloodInventory,
  upsertBloodStock,
  updateBloodStock,
  deleteBloodStock,
} from './blood.service.js';

export const getBloodList = asyncHandler(async (req, res) => {
  const { items, meta } = await listBloodAvailability(req.validated.query);
  return sendResponse(res, 200, 'Blood availability fetched successfully', items, meta);
});

export const getMyBlood = asyncHandler(async (req, res) => {
  const items = await getMyBloodInventory(req.user.id);
  return sendResponse(res, 200, 'Provider blood inventory fetched successfully', items);
});

export const saveBloodStock = asyncHandler(async (req, res) => {
  const record = await upsertBloodStock(req.user.id, req.body);
  return sendResponse(res, 201, 'Blood inventory saved successfully', record);
});

export const patchBloodStock = asyncHandler(async (req, res) => {
  const record = await updateBloodStock(req.user.id, req.params.id, req.body);
  return sendResponse(res, 200, 'Blood inventory updated successfully', record);
});

export const removeBloodStock = asyncHandler(async (req, res) => {
  const result = await deleteBloodStock(req.user.id, req.params.id);
  return sendResponse(res, 200, 'Blood inventory record deleted', result);
});
