const express = require('express')
const router = express.Router()

const { ensureAuthenticated } = require("../conf/auth.js")

const { getRatings, addRating, getYourRatings, editYourRating, deleteYourRating } = require('../controllers/rating')

// Ratings cho một phim cụ thể
router.get('/movies/:name/ratings', ensureAuthenticated, getRatings);
router.post('/movies/:name/ratings', ensureAuthenticated, addRating);

// Trang tổng hợp "Your Ratings"
router.get('/', ensureAuthenticated, getYourRatings)
router.post('/', ensureAuthenticated, editYourRating)
router.post('/delete', ensureAuthenticated, deleteYourRating)

module.exports = router