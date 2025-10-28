const express = require('express')
const router = express.Router()
const { renderRecommendations } = require('../controllers/recommendation')

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next()
    }
    req.flash('error', 'Please log in to see recommendations')
    res.redirect('/auth/login')
}

// Get personalized recommendations
router.get('/', isAuthenticated, renderRecommendations)

module.exports = router