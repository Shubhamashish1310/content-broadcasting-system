const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const { uploadContent, getMyContent } = require('../controllers/content.controller');

// Multer error handler wrapper
const handleUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

// Teacher only routes
router.post('/upload', authenticate, authorize('teacher'), handleUpload, uploadContent);
router.get('/my', authenticate, authorize('teacher'), getMyContent);

module.exports = router;