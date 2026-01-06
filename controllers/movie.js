const multer = require('multer');
const path = require('path');

const { Movie } = require('../models/movie')
const { Rating } = require('../models/rating')
const { Blog } = require('../models/blog')
const { Comment } = require('../models/comment');
const { Purchase } = require('../models/purchase');

const { checkWishlistStatus } = require('./wishlist')

// MovieController class
class MovieController {
    constructor() {
        this.movieRepo = Movie; // MovieRepository
        this.ratingRepo = Rating; // RatingRepository
        this.fileStorageService = null; // File storage service
    }

    // listMovies() - Get all movies
    async listMovies(req, res) {
        try {
            const movies = await this.movieRepo.find({});
            
            // Calculate year and rating for each movie
            const moviesWithRating = await Promise.all(movies.map(async (movie) => {
                const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A';
                const ratings = await this.ratingRepo.find({ movie: movie._id });
                const avgRating = ratings.length > 0 
                    ? (ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length).toFixed(1)
                    : 0;
                
                return {
                    ...movie.toObject(),
                    year: year,
                    avgRating: parseFloat(avgRating),
                    ratingCount: ratings.length
                };
            }));

            res.render('mdb/movie/movies', { movies: moviesWithRating });
        } catch (error) {
            console.error('Error loading movies:', error);
            req.flash('error', 'Error loading movies');
            res.redirect('/mdb/');
        }
    }

    // getMovieDetails() - Get movie by name
    async getMovieDetails(req, res) {
        try {
            const movie = await this.movieRepo.findOne({ name: req.params.name });
            if (!movie) {
                req.flash('error', 'Movie not found');
                return res.redirect('/mdb/movies');
            }

            const blogs = await Blog.find({ "movie.name": movie.name });
            const ratings = await this.ratingRepo.find({ movie: movie._id }).populate('user');
            const blogIds = blogs.map(b => b._id);
            const comments = await Comment.find({ blog: { $in: blogIds } });

            const avgRating = ratings.length > 0
                ? (ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length).toFixed(1)
                : 0;

            let isInWishlist = false;
            let isPurchased = false;
            if (req.user) {
                isInWishlist = await checkWishlistStatus(req.user._id, movie._id);
                const purchase = await Purchase.findOne({ user: req.user._id, movie: movie._id });
                if (purchase) {
                    isPurchased = true;
                }
            }

            res.render('mdb/movie/movie', {
                movie,
                user: req.user,
                blogs,
                ratings,
                isInWishlist,
                isPurchased,
                avgRating,
                ratingCount: ratings.length,
                commentCount: comments.length
            });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error loading movie');
            res.redirect('/mdb/movies');
        }
    }

    // handleMovieAddEdit() - Add or edit movie
    async handleMovieAddEdit(req, res, isEdit = false) {
        try {
            const movieData = req.body;

            if (req.file) {
                movieData.thumbnail = '/uploads/thumbnails/' + req.file.filename;
            }

            if (isEdit) {
                const movie = await this.movieRepo.findById(req.params.id);
                if (!movie) {
                    req.flash('error', 'Movie not found');
                    return res.redirect('/admin/movies');
                }
                Object.assign(movie, movieData);
                await movie.save();
                req.flash('success', 'Movie updated successfully');
                res.redirect('/admin/movies');
            } else {
                const newMovie = new this.movieRepo(movieData);
                await newMovie.save();
                req.flash('success', 'Movie added successfully!');
                res.redirect('/mdb/movies');
            }
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error processing movie');
            res.redirect(isEdit ? '/admin/movies' : '/mdb/movies/addMovie');
        }
    }

    // deleteMovie() - Delete movie and related data
    async deleteMovie(req, res) {
        try {
            const movie = await this.movieRepo.findById(req.params.id);
            
            if (!movie) {
                req.flash('error', 'Movie not found');
                return res.redirect('/admin/movies');
            }

            // Delete all related data
            await this.ratingRepo.deleteMany({ movie: movie._id });
            await Blog.deleteMany({ "movie.name": movie.name });
            await Purchase.deleteMany({ movie: movie._id });
            
            await movie.deleteOne();

            req.flash('success', 'Movie and all related data deleted successfully');
            res.redirect('/admin/movies');
        } catch (error) {
            console.error('Error deleting movie:', error);
            req.flash('error', 'Error deleting movie');
            res.redirect('/admin/movies');
        }
    }
}

// MovieSearchController class
class MovieSearchController {
    constructor() {
        this.movieRepo = Movie;
        this.ratingRepo = Rating;
    }

    // searchMoviesByQuery() - Search movies by keyword
    async searchMoviesByQuery(keyword) {
        return await this.movieRepo.find({ 
            name: { $regex: keyword, $options: 'i' } 
        });
    }

    // filterMoviesByParams() - Filter movies by parameters
    async filterMoviesByParams(params) {
        const filter = {};
        if (params.year) {
            filter.releaseDate = { 
                $gte: new Date(`${params.year}-01-01`),
                $lte: new Date(`${params.year}-12-31`)
            };
        }
        if (params.language) {
            filter.language = params.language;
        }
        return await this.movieRepo.find(filter);
    }

    // sortYourMoviesByRange() - Sort movies by rating range
    async sortYourMoviesByRange(minRating, maxRating) {
        const movies = await this.movieRepo.find({});
        const moviesWithRating = [];

        for (const movie of movies) {
            const ratings = await this.ratingRepo.find({ movie: movie._id });
            const avgRating = ratings.length > 0 
                ? ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length
                : 0;
            
            if (avgRating >= minRating && avgRating <= maxRating) {
                moviesWithRating.push({ ...movie.toObject(), avgRating });
            }
        }
        return moviesWithRating;
    }

    // sortYourMovies() - Sort movies by criteria
    sortYourMovies(movies, sortBy = 'name', order = 'asc') {
        return movies.sort((a, b) => {
            let comparison = 0;
            if (sortBy === 'name') {
                comparison = a.name.localeCompare(b.name);
            } else if (sortBy === 'rating') {
                comparison = (a.avgRating || 0) - (b.avgRating || 0);
            } else if (sortBy === 'year') {
                const yearA = a.releaseDate ? new Date(a.releaseDate).getFullYear() : 0;
                const yearB = b.releaseDate ? new Date(b.releaseDate).getFullYear() : 0;
                comparison = yearA - yearB;
            }
            return order === 'desc' ? -comparison : comparison;
        });
    }
}

// Initialize controllers
const movieController = new MovieController();
const movieSearchController = new MovieSearchController();

// Cấu hình nơi lưu file
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/thumbnails');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Chỉ cho phép ảnh PNG/JPG/JPEG/WEBP
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only image files (jpg, jpeg, png, webp) are allowed!'));
};

// Khởi tạo upload
const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});


const handleMovieAdd = (req, res) => {
    // Use MovieController
    movieController.handleMovieAddEdit(req, res, false);
}

const getAllMovies = async (req, res) => {
    // Use MovieController
    await movieController.listMovies(req, res);
}


const getMovie = async (req, res) => {
    // Use MovieController
    await movieController.getMovieDetails(req, res);
}

const deleteMovie = async (req, res) => {
    // Use MovieController
    await movieController.deleteMovie(req, res);
}

const editMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            req.flash('error', 'Movie not found');
            return res.redirect('/admin/movies');
        }
        res.render('mdb/admin/editMovie', { movie });
    } catch (error) {
        console.error('Error fetching movie:', error);
        req.flash('error', 'Error loading movie');
        res.redirect('/admin/movies');
    }
}

const editMovieSubmit = async (req, res) => {
    // Use MovieController
    await movieController.handleMovieAddEdit(req, res, true);
}

// Admin: Get all movies with stats
const getAllMoviesAdmin = async (req, res) => {
    try {
        const movies = await Movie.find({});
        
        const moviesWithStats = await Promise.all(movies.map(async (movie) => {
            const ratings = await Rating.find({ movie: movie._id });
            const purchases = await Purchase.countDocuments({ movie: movie._id });
            const comments = await Blog.countDocuments({ "movie.name": movie.name });
            
            const avgRating = ratings.length > 0 
                ? (ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length).toFixed(1)
                : 0;
            
            return {
                ...movie.toObject(),
                stats: {
                    avgRating: parseFloat(avgRating),
                    ratingsCount: ratings.length,
                    purchasesCount: purchases,
                    commentsCount: comments
                }
            };
        }));

        res.render('mdb/admin/manageMovies', { movies: moviesWithStats });
    } catch (error) {
        console.error('Error loading movies:', error);
        req.flash('error', 'Error loading movies');
        res.redirect('/admin');
    }
}

// Admin: Show add movie form
const getAddMovieForm = (req, res) => {
    res.render('mdb/admin/addMovie');
}

// Movie Search Controller functionality (merged from MovieSearchController)
const getSearch = async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        
        // Use MovieSearchController
        const movies = await movieSearchController.searchMoviesByQuery(keyword);

        // Calculate year and rating for each movie
        const moviesWithRating = await Promise.all(movies.map(async (movie) => {
            const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A';
            const ratings = await Rating.find({ movie: movie._id });
            const avgRating = ratings.length > 0 
                ? (ratings.reduce((sum, r) => sum + (r.rating || 0), 0) / ratings.length).toFixed(1)
                : 0;
            
            return {
                ...movie.toObject(),
                year: year,
                avgRating: parseFloat(avgRating),
                ratingCount: ratings.length
            };
        }));

        res.render('mdb/movie/movies', { 
            movies: moviesWithRating,
            searchKeyword: keyword
        });
    } catch (error) {
        console.error('Error searching movies:', error);
        req.flash('error', 'Error searching movies');
        res.redirect('/mdb/movies');
    }
}




module.exports = { 
    getAllMovies, 
    getMovie, 
    deleteMovie,
    editMovie,
    editMovieSubmit,
    handleMovieAdd,
    getAllMoviesAdmin,
    getAddMovieForm,
    getSearch,
    upload,
    MovieController,
    MovieSearchController,
    movieController,
    movieSearchController
}