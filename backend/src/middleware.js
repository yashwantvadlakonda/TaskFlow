import jwt from 'jsonwebtoken';
export function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); } catch { return res.status(401).json({ error: 'Invalid or expired token' }); }
}
export function errorHandler(error, req, res, next) {
  if (error.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })) });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(error);
  res.status(error.status || 500).json({ error: error.message || 'Internal server error' });
}
