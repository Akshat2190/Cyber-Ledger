require('dotenv').config();

const requireApiKey = (req, res, next) => {
  const key = req.headers['x-api-key'];
  if (process.env.BACKEND_API_KEY && key === process.env.BACKEND_API_KEY) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
};

module.exports = requireApiKey;
