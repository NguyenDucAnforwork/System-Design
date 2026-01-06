const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../conf/auth');
const purchaseController = require('../controllers/purchase');

// Get Purchase Page
router.get('/purchase/:movieId', ensureAuthenticated, purchaseController.getPurchasePage);

// Process Purchase
router.post('/purchase/:movieId', ensureAuthenticated, purchaseController.processPurchase);

// Cancel Purchase (new route)
router.post('/purchase/cancel/:movieId', ensureAuthenticated, purchaseController.cancelPurchase);

// Get My Purchases
router.get('/my-purchases', ensureAuthenticated, purchaseController.getMyPurchases);

module.exports = router;
