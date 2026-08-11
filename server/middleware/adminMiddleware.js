const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  if (req.user.status === 'disabled') {
    return res.status(403).json({ message: 'Your account has been disabled. Please contact an administrator.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrative privileges required.' });
  }

  next();
};

module.exports = { requireAdmin };
