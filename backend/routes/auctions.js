const express = require('express');
const router = express.Router();
const {
  getAuctions,
  getAuction,
  createAuction,
  updateAuction,
  deleteAuction,
  getMyAuctions,
  getMyBidAuctions,
  toggleWatch,
} = require('../controllers/auctionController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/', getAuctions);
router.get('/my/listings', protect, getMyAuctions);
router.get('/my/bids', protect, getMyBidAuctions);
router.get('/:id', getAuction);

// Protected routes
router.post('/', protect, createAuction);
router.put('/:id', protect, updateAuction);
router.delete('/:id', protect, deleteAuction);
router.post('/:id/watch', protect, toggleWatch);

module.exports = router;
