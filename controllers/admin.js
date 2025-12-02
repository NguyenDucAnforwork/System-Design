const { User } = require('../models/user');
const { Movie } = require('../models/movie');
const { Rating } = require('../models/rating');
const { Blog } = require('../models/blog');

// Admin Dashboard
const getDashboard = async (req, res) => {
    try {
        const stats = {
            totalUsers: await User.countDocuments(),
            totalMovies: await Movie.countDocuments(),
            totalRatings: await Rating.countDocuments(),
            totalComments: await Blog.countDocuments()
        };

        res.render('mdb/admin/dashboard', { stats });
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        req.flash('error', 'Error loading dashboard');
        res.redirect('/mdb/');
    }
};

module.exports = {
    getDashboard
};
