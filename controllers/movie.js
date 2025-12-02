const multer = require('multer');
const path = require('path');

const { Movie } = require('../models/movie')
const { Rating } = require('../models/rating')
const { Blog } = require('../models/blog')
const { Comment } = require('../models/comment');
const { Purchase } = require('../models/purchase'); // Add this line

const { checkWishlistStatus } = require('./wishlist')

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
    const newMovieData = req.body;

    if (req.file) {
        newMovieData.thumbnail = '/uploads/thumbnails/' + req.file.filename;
    }

    const newMovie = new Movie(newMovieData);

    newMovie.save()
        .then(() => {
            req.flash('success', 'Movie added successfully!');
            res.redirect('/mdb/movies');
        })
        .catch(err => {
            console.error(err);
            req.flash('error', 'Error adding movie. Please try again.');
            res.redirect('/mdb/movies/addMovie');
        });
};



const getAllMovies = async (req, res) => {
    try {
        const movies = await Movie.find({});
        
        // Calculate year and rating for each movie
        const moviesWithRating = await Promise.all(movies.map(async (movie) => {
            // Extract year from releaseDate
            const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A';
            
            // Get ratings for this movie
            const ratings = await Rating.find({ movie: movie._id });
            
            // Calculate average rating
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

        console.log("Movies loaded with ratings:", moviesWithRating.map(m => ({
            name: m.name,
            year: m.year,
            avgRating: m.avgRating,
            ratingCount: m.ratingCount
        })));

        res.render('mdb/movie/movies', { movies: moviesWithRating });
    } catch (error) {
        console.error('Error loading movies:', error);
        req.flash('error', 'Error loading movies');
        res.redirect('/mdb/');
    }
}


const getMovie = async (req, res) => {
  try {
    // 🔹 Lấy phim theo name trong URL
    const movie = await Movie.findOne({ name: req.params.name });
    if (!movie) {
      req.flash('error', 'Movie not found');
      return res.redirect('/mdb/movies');
    }

    // 🔹 Blog: embedded MovieSchema → truy theo movie.name
    const blogs = await Blog.find({ "movie.name": movie.name });

    // 🔹 Rating: ref ObjectId → truy theo movie._id
    const ratings = await Rating.find({ movie: movie._id }).populate('user');

    // 🔹 Comment: không có field movie → phải tìm theo blog._id
    const blogIds = blogs.map(b => b._id);
    const comments = await Comment.find({ blog: { $in: blogIds } });

    // 🔹 Tính trung bình rating
    const avgRating =
      ratings.length > 0
        ? (
            ratings.reduce((sum, r) => sum + (r.rating || 0), 0) /
            ratings.length
          ).toFixed(1)
        : 0;

    // 🔹 Wishlist check
    let isInWishlist = false;
    let isPurchased = false;
    if (req.user) {
      isInWishlist = await checkWishlistStatus(req.user._id, movie._id);
      const purchase = await Purchase.findOne({ user: req.user._id, movie: movie._id });
      if (purchase) {
          isPurchased = true;
      }
    }

    // 🔹 Render view với dữ liệu đã xử lý
    res.render('mdb/movie/movie', {
      movie,
      user: req.user,
      blogs,
      ratings, // Pass ratings to the view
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
};



const deleteMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        
        if (!movie) {
            req.flash('error', 'Movie not found');
            return res.redirect('/admin/movies');
        }

        // Delete all related data
        await Rating.deleteMany({ movie: movie._id });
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
    try {
        const movie = await Movie.findById(req.params.id);
        
        if (!movie) {
            req.flash('error', 'Movie not found');
            return res.redirect('/admin/movies');
        }

        // Handle thumbnail upload if new file is uploaded
        if (req.file) {
            req.body.thumbnail = '/uploads/thumbnails/' + req.file.filename;
        }

        Object.assign(movie, req.body);
        await movie.save();

        req.flash('success', 'Movie updated successfully');
        res.redirect('/admin/movies');
    } catch (error) {
        console.error('Error updating movie:', error);
        req.flash('error', 'Error updating movie');
        res.redirect(`/admin/movies/edit/${req.params.id}`);
    }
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


module.exports = { 
    getAllMovies, 
    getMovie, 
    deleteMovie,
    editMovie,
    editMovieSubmit,
    handleMovieAdd,
    getAllMoviesAdmin,
    getAddMovieForm,
    upload,
}