import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import { registerUser, loginUser, getCurrentUserProfile } from './auth.services.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  return sendResponse(res, 201, 'Account created successfully', result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  return sendResponse(res, 200, 'Login successful', result);
});

export const logout = asyncHandler(async (_req, res) => {
  return sendResponse(res, 200, 'Logged out successfully. Please remove the token on the client.');
});

export const getMe = asyncHandler(async (req, res) => {
  const result = await getCurrentUserProfile(req.user.id);
  return sendResponse(res, 200, 'Profile fetched successfully', result);
});
