const multer = require('multer');
const path = require('path');

const { Movie } = require('../models/movie')
const { Rating } = require('../models/rating')
const { Blog } = require('../models/blog')
const { Comment } = require('../models/comment');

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
    const ratings = await Rating.find({ movie: movie._id });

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
    if (req.user) {
      isInWishlist = await checkWishlistStatus(req.user._id, movie._id);
    }

    // 🔹 Render view với dữ liệu đã xử lý
    res.render('mdb/movie/movie', {
      movie,
      user: req.user,
      blogs,
      isInWishlist,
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



const deleteMovie = (req, res) => {
    Movie.findOne({ name: req.params.name }).then(movie => {
        Rating.deleteMany({ movie }).then(() => {
            Blog.deleteMany({ movie }).then(() => {
                movie.remove().then(() => {
                    res.redirect('/mdb/movies')
                })
            })
        })
    })
}

const editMovie = (req, res) => {
    Movie.findOne({ name: req.params.name }).then(movie => {
        res.render('mdb/movie/editMovie', { movie })
    })
}

const editMovieSubmit = (req, res) => {
    Movie.findOneAndUpdate({ name: req.params.name}, req.body).then(() => {
        res.redirect('/mdb/movies')
    })
}


module.exports = { 
    getAllMovies, 
    getMovie, 
    deleteMovie,
    editMovie,
    editMovieSubmit,
    handleMovieAdd,
    upload,
}