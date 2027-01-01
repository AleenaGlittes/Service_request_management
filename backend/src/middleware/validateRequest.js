const AppError = require('../utils/AppError');

const validateRequest = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join('.') || issue.path.join('.'),
      message: issue.message,
    }));

    const firstMessage = errors[0]?.message || 'Validation failed';
    return next(new AppError(firstMessage, 400, errors));
  }

  if (result.data.body !== undefined) {
    req.body = result.data.body;
  }
  if (result.data.query !== undefined) {
    req.query = result.data.query;
  }
  if (result.data.params !== undefined) {
    req.params = result.data.params;
  }

  next();
};

module.exports = validateRequest;
