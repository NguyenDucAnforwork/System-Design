const { User } = require('../models/user');
const { Movie } = require('../models/movie');
const { Rating } = require('../models/rating');
const { Blog } = require('../models/blog');

// AdminController class
class AdminController {
    constructor() {
        this.userRepo = User;
        this.movieRepo = Movie;
    }

    // analytics() - Get analytics/statistics
    async analytics() {
        return {
            totalUsers: await this.userRepo.countDocuments(),
            totalMovies: await this.movieRepo.countDocuments(),
            totalRatings: await Rating.countDocuments(),
            totalComments: await Blog.countDocuments()
        };
    }

    // viewDashboard() - View admin dashboard
    async viewDashboard(req, res) {
        try {
            const stats = await this.analytics();
            res.render('mdb/admin/dashboard', { stats });
        } catch (error) {
            console.error('Error loading admin dashboard:', error);
            req.flash('error', 'Error loading dashboard');
            res.redirect('/mdb/');
        }
    }
}

const adminController = new AdminController();

// Admin Dashboard
const getDashboard = async (req, res) => {
    await adminController.viewDashboard(req, res);
};

module.exports = {
    getDashboard,
    AdminController,
    adminController
};
