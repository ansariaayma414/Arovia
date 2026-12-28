import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import {
  listCatalogMedicines,
  getMedicineWithProviders,
  createCatalogMedicine,
  getProviderMedicineInventory,
  addMedicineToProviderInventory,
  updateProviderMedicineInventory,
  deleteProviderMedicineInventory,
} from './medicine.service.js';

export const getMedicines = asyncHandler(async (req, res) => {
  const { items, meta } = await listCatalogMedicines(req.query);
  return sendResponse(res, 200, 'Medicines fetched successfully', items, meta);
});

export const getMedicineById = asyncHandler(async (req, res) => {
  const medicine = await getMedicineWithProviders(req.params.id);
  return sendResponse(res, 200, 'Medicine details fetched successfully', medicine);
});

export const createMedicine = asyncHandler(async (req, res) => {
  const medicine = await createCatalogMedicine(req.body);
  return sendResponse(res, 201, 'Medicine added to catalog', medicine);
});

export const getMyInventory = asyncHandler(async (req, res) => {
  const { items, meta } = await getProviderMedicineInventory(req.user.id, req.query);
  return sendResponse(res, 200, 'Provider medicine inventory fetched successfully', items, meta);
});

export const upsertMyInventory = asyncHandler(async (req, res) => {
  const record = await addMedicineToProviderInventory(req.user.id, req.body);
  return sendResponse(res, 201, 'Medicine inventory saved successfully', record);
});

export const patchMyInventory = asyncHandler(async (req, res) => {
  const record = await updateProviderMedicineInventory(req.user.id, req.params.inventoryId, req.body);
  return sendResponse(res, 200, 'Medicine inventory updated successfully', record);
});

export const removeMyInventory = asyncHandler(async (req, res) => {
  const result = await deleteProviderMedicineInventory(req.user.id, req.params.inventoryId);
  return sendResponse(res, 200, 'Medicine removed from inventory', result);
});
