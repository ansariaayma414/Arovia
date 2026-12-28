export class ApiResponse {
  constructor(statusCode, message, data = null, meta = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (meta) {
      this.meta = meta;
    }
  }
}

export function sendResponse(res, statusCode, message, data = null, meta = null) {
  return res.status(statusCode).json(new ApiResponse(statusCode, message, data, meta));
}
