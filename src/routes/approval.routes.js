const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  getAllContent,
  getPendingContent,
  approveContent,
  rejectContent,
} = require('../controllers/approval.controller');

// Principal only
router.get('/all', authenticate, authorize('principal'), getAllContent);
router.get('/pending', authenticate, authorize('principal'), getPendingContent);
router.patch('/:id/approve', authenticate, authorize('principal'), approveContent);
router.patch('/:id/reject', authenticate, authorize('principal'), rejectContent);

module.exports = router;