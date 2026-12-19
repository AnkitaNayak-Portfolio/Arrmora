export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed',
      errors,
    });
  }
  req.body = result.data;
  next();
};

export const validateObjectId =
  (paramName = 'id') =>
  (req, res, next) => {
    const val = req.params[paramName];
    if (!val || !/^[0-9a-fA-F]{24}$/.test(val)) {
      return res.status(400).json({ success: false, message: `Invalid ${paramName} parameter` });
    }
    next();
  };
