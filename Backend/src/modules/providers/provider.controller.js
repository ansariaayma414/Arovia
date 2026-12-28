import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/ApiResponse.js";
import {
  listProviders,
  getProviderDetailsById,
  getMyProviderProfile,
  createProviderProfile,
  updateMyProviderProfile,
} from "./provider.service.js";

export const createMeProvider = asyncHandler(async (req, res) => {
  const provider = await createProviderProfile(req.user.id, req.body);
  return sendResponse(
    res,
    201,
    "Provider profile created successfully",
    provider,
  );
});
export const getProviders = asyncHandler(async (req, res) => {
  const { items, meta } = await listProviders(req.validated.query);
  return sendResponse(res, 200, "Providers fetched successfully", items, meta);
});

export const getProviderById = asyncHandler(async (req, res) => {
  const provider = await getProviderDetailsById(req.params.id);
  return sendResponse(
    res,
    200,
    "Provider details fetched successfully",
    provider,
  );
});

export const getMeProvider = asyncHandler(async (req, res) => {
  const provider = await getMyProviderProfile(req.user.id);
  return sendResponse(
    res,
    200,
    "Provider profile fetched successfully",
    provider,
  );
});

export const updateMeProvider = asyncHandler(async (req, res) => {
  const provider = await updateMyProviderProfile(req.user.id, req.body);
  return sendResponse(
    res,
    200,
    "Provider profile updated successfully",
    provider,
  );
});
