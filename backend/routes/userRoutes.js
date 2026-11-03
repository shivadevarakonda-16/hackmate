const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getUsers,
  getUserById,
  adminUpdateUser,
  adminDeleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/', protect, getUsers);
router.get('/:id', protect, getUserById);

// Admin-specific routes
router.put('/admin/:id', protect, adminOnly, adminUpdateUser);
router.delete('/admin/:id', protect, adminOnly, adminDeleteUser);

module.exports = router;
