const path = require('path');
module.exports = (req, res, next) => {
  if (req.accepts('html')) {
    return res.status(404).sendFile(path.join(__dirname, '..', 'public', 'error-pages', '404.html'));
  }
  res.status(404).json({ error: 'Not found' });
};
