const express = require('express')
const router = express.Router()
const { addToWishlist, removeFromWishlist, getUserWishlist } = require('../controllers/wishlist')

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next()
    }
    req.flash('error', 'Please log in to access this feature')
    res.redirect('/auth/login')
}

// Add movie to wishlist
router.post('/add/:movieId', isAuthenticated, addToWishlist)

// Remove movie from wishlist
router.post('/remove/:movieId', isAuthenticated, removeFromWishlist)

// Get user's wishlist
router.get('/', isAuthenticated, getUserWishlist)

module.exports = router