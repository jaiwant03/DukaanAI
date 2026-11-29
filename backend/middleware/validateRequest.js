const AppError = require('../utils/apiError');

function requireBodyFields(fields) {
  return function validateBody(req, _res, next) {
    if (!req.body || typeof req.body !== 'object') {
      return next(new AppError('Request body must be a JSON object.', 400, 'INVALID_BODY'));
    }

    const missing = fields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
    });

    if (missing.length > 0) {
      return next(
        new AppError(
          `Missing required field(s): ${missing.join(', ')}`,
          400,
          'MISSING_FIELDS',
          { missing }
        )
      );
    }

    return next();
  };
}

module.exports = {
  requireBodyFields,
};
