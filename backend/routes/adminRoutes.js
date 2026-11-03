const express = require('express');
const router = express.Router();
const { getAdminStats, getAllInvitations } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

router.get('/stats', protect, adminOnly, getAdminStats);
router.get('/invitations', protect, adminOnly, getAllInvitations);

module.exports = router;
