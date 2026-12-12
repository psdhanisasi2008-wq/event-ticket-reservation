function containsUnsafeKey(value) {
  if (!value || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, nested]) =>
    key.startsWith('$') || key.includes('.') || containsUnsafeKey(nested),
  );
}

export default function mongoQueryProtection(req, res, next) {
  if (containsUnsafeKey(req.body) || containsUnsafeKey(req.query) || containsUnsafeKey(req.params)) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_QUERY', message: 'Unsafe database query syntax is not allowed' },
    });
  }
  return next();
}
