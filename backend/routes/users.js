const express = require('express');
const router = express.Router();
const { getUserProfile, getDashboard, getUsers } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, getDashboard);
router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', getUserProfile);

module.exports = router;
