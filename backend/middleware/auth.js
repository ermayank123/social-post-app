const jwt = require('jsonwebtoken');

// Verifies "Authorization: Bearer <token>" and attaches req.user = { id, username }
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (e) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
