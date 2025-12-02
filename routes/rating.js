const express = require('express')
const router = express.Router()

const { ensureAuthenticated } = require("../conf/auth.js")

const { 
    getRatings, 
    addRating, 
    getYourRatings, 
    editYourRating, 
    deleteYourRating,
    editRatingFromMoviePage,
    deleteRatingFromMoviePage
} = require('../controllers/rating')

// Ratings cho một phim cụ thể
router.get('/movies/:name/ratings', ensureAuthenticated, getRatings);
router.post('/movies/:name/ratings', ensureAuthenticated, addRating);

// CRUD directly from Movie Page
router.post('/edit/:id', ensureAuthenticated, editRatingFromMoviePage);
router.post('/delete/:id', ensureAuthenticated, deleteRatingFromMoviePage);

// Trang tổng hợp "Your Ratings"
router.get('/', ensureAuthenticated, getYourRatings)
router.post('/', ensureAuthenticated, editYourRating)
router.post('/delete', ensureAuthenticated, deleteYourRating)

module.exports = router