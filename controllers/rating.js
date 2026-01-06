const { Rating } = require('../models/rating')
const { Movie } = require('../models/movie')

// RatingController class
class RatingController {
    constructor() {
        this.ratingRepo = Rating; // RatingRepository
    }

    // ratingPage() - Show rating page
    async ratingPage(req, res) {
        try {
            const movie = await Movie.findOne({ name: req.params.name });
            if (!movie) {
                req.flash('error', 'Movie not found');
                return res.redirect('/mdb/movies');
            }

            const ratings = await this.ratingRepo.find({ movie }).populate('user');

            const UserRated = () => {
                for(let rating of ratings){
                    if(rating.user.username == req.user.username) {
                        return true
                    }
                }
                return false
            }

            let ratingSum = 0
            for(let rating of ratings) {
                ratingSum += rating.rating
            }

            res.render('mdb/rating/movieRating', 
            { 
                movie, 
                user: req.user, 
                ratings, 
                UserRated: UserRated(),
                avgRating: ratings.length == 0 ? 0 : ratingSum / ratings.length
            });
        } catch (error) {
            console.error('Error in getRatings:', error);
            req.flash('error', 'Error loading ratings');
            res.redirect('/mdb/movies');
        }
    }

    // getAllRatingsByUser() - Get all user ratings
    async getAllRatingsByUser(userId) {
        return await this.ratingRepo.find({ user: userId }).populate('movie');
    }

    // addRating() - Add rating to movie
    async addRating(req, res, ratingData) {
        try {
            console.log('=== Add Rating Debug ===');
            console.log('User:', req.user.username);
            console.log('Movie name:', req.params.name);
            console.log('Rating:', ratingData.rating);
            console.log('Review:', ratingData.review);

            const movie = await Movie.findOne({ name: req.params.name });
            if (!movie) {
                req.flash('error', 'Movie not found');
                return res.redirect('/mdb/movies');
            }

            const existingRating = await this.ratingRepo.findOne({ 
                user: req.user._id, 
                movie: movie._id 
            });

            if (existingRating) {
                req.flash('error', 'You have already rated this movie');
                return res.redirect(`/mdb/movies/${req.params.name}`);
            }

            const newRating = new this.ratingRepo({
                user: req.user._id,
                rating: ratingData.rating,
                review: ratingData.review,
                movie: movie._id
            });

            await newRating.save();
            console.log('Rating saved successfully:', newRating);
            
            req.flash('success', 'Rating added successfully!');
            res.redirect(`/mdb/movies/${req.params.name}`);
        } catch (error) {
            console.error('Error in addRating:', error);
            req.flash('error', 'Error adding rating');
            res.redirect(`/mdb/movies/${req.params.name}`);
        }
    }

    // updateRatingByUser() - Update rating
    async updateRatingByUser(ratingId, newRating, newReview) {
        const rating = await this.ratingRepo.findById(ratingId);
        if (rating) {
            rating.rating = newRating;
            rating.review = newReview;
            await rating.save();
            return rating;
        }
        return null;
    }
}

const ratingController = new RatingController();

const getRatings = async (req, res) => {
    await ratingController.ratingPage(req, res);
}

const addRating = async (req, res) => {
    try {
        console.log('=== Add Rating Debug ===');
        console.log('User:', req.user.username);
        console.log('Movie name:', req.params.name);
        console.log('Rating:', req.body.rating);
        console.log('Review:', req.body.review);

        const movie = await Movie.findOne({ name: req.params.name });
        if (!movie) {
            req.flash('error', 'Movie not found');
            return res.redirect('/mdb/movies');
        }

        // Check if user already rated this movie
        const existingRating = await Rating.findOne({ 
            user: req.user._id, 
            movie: movie._id 
        });

        if (existingRating) {
            req.flash('error', 'You have already rated this movie');
            return res.redirect(`/mdb/movies/${req.params.name}`);
        }

        const newRating = new Rating({
            user: req.user._id,  // Use user ID, not the full user object
            rating: req.body.rating,
            review: req.body.review,
            movie: movie._id
        });

        await newRating.save();
        console.log('Rating saved successfully:', newRating);
        
        req.flash('success', 'Rating added successfully!');
        res.redirect(`/mdb/movies/${req.params.name}`);
    } catch (error) {
        console.error('Error in addRating:', error);
        req.flash('error', 'Error adding rating');
        res.redirect('/mdb/movies');
    }
}

const getYourRatings = async (req, res) => {
    try {
        const ratings = await Rating.find({ user: req.user }).populate('movie');
        // Filter out ratings where movie is null (deleted movies)
        const validRatings = ratings.filter(rating => rating.movie !== null);
        res.render('mdb/rating/yourRatings', { ratings: validRatings, user: req.user });
    } catch (error) {
        console.error('Error in getYourRatings:', error);
        req.flash('error', 'Error loading your ratings');
        res.redirect('/mdb/');
    }
}

const editYourRating = async (req, res) => {
    try {
        const rating = await Rating.findById(req.body.id).populate('movie');
        if (!rating) return res.status(404).json({ success: false, message: 'Rating not found' });

        rating.review = req.body.review;
        rating.rating = req.body.rating;
        await rating.save();

        res.json({
            success: true,
            updatedRating: {
                id: rating._id,
                rating: rating.rating,
                review: rating.review,
                movie: rating.movie.name
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const deleteYourRating = (req, res) => {
    Rating.deleteOne({_id: req.body.id}).then(() => {
        res.redirect('/mdb/rating')
    })
}

const editRatingFromMoviePage = async (req, res) => {
    try {
        const rating = await Rating.findById(req.params.id).populate('movie');
        
        if (!rating) {
            req.flash('error', 'Rating not found');
            return res.redirect('back');
        }

        // Check authorization: User must own the rating
        if (rating.user.toString() !== req.user._id.toString()) {
            req.flash('error', 'Unauthorized');
            return res.redirect(`/mdb/movies/${rating.movie.name}`);
        }

        rating.rating = req.body.rating;
        rating.review = req.body.review;
        await rating.save();

        req.flash('success', 'Review updated successfully');
        res.redirect(`/mdb/movies/${rating.movie.name}`);
    } catch (err) {
        console.error(err);
        req.flash('error', 'Server error');
        res.redirect('back');
    }
};

const deleteRatingFromMoviePage = async (req, res) => {
    try {
        const rating = await Rating.findById(req.params.id).populate('movie');
        
        if (!rating) {
            req.flash('error', 'Rating not found');
            return res.redirect('back');
        }

        // Check authorization: User must own the rating OR be admin
        const isOwner = rating.user.toString() === req.user._id.toString();
        const isAdmin = req.user.username === 'admin'; // Hardcoded admin check as per requirement

        if (!isOwner && !isAdmin) {
            req.flash('error', 'Unauthorized');
            return res.redirect(`/mdb/movies/${rating.movie.name}`);
        }

        const movieName = rating.movie.name;
        await Rating.deleteOne({ _id: req.params.id });

        req.flash('success', 'Review deleted successfully');
        res.redirect(`/mdb/movies/${movieName}`);
    } catch (err) {
        console.error(err);
        req.flash('error', 'Server error');
        res.redirect('back');
    }
};

module.exports = { 
    getRatings, 
    addRating, 
    getYourRatings, 
    editYourRating, 
    deleteYourRating,
    editRatingFromMoviePage,
    deleteRatingFromMoviePage,
    RatingController,
    ratingController
}