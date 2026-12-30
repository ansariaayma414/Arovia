import { ApiError } from '../utils/ApiError.js';

export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const formattedErrors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    return next(
      new ApiError(
        400,
        formattedErrors[0].message,
        formattedErrors
      )
    );
  }

  req.validated ??= {};
  req.validated[source] = result.data;

  next();
};