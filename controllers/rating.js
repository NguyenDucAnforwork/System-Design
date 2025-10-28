const { Rating } = require('../models/rating')
const { Movie } = require('../models/movie')

const getRatings = async (req, res) => {
    try {
        const movie = await Movie.findOne({ name: req.params.name });
        if (!movie) {
            req.flash('error', 'Movie not found');
            return res.redirect('/mdb/movies');
        }

        const ratings = await Rating.find({ movie }).populate('user');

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


module.exports = { getRatings, addRating, getYourRatings, editYourRating, deleteYourRating }