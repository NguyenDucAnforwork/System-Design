const express = require('express');
const fs = require('fs');
const multer = require('multer');

const router = express.Router();
const path = require('path');

const { ensureAuthenticated } = require("../conf/auth.js");

const { 
  getAllMovies,
  getMovie,
  deleteMovie,
  editMovie,
  editMovieSubmit,
  handleMovieAdd,
  upload,
} = require('../controllers/movie');

const { getRatings, addRating } = require('../controllers/rating');
const { getBlog, addBlog } = require('../controllers/blog');
const { addComment } = require('../controllers/comment');

/* -------------------- Multer config for thumbnails -------------------- */
// Lưu file vào: public/uploads/movies
const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'movies');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

const fileFilter = (_req, file, cb) => {
  const ok = /jpeg|jpg|png|gif|webp/.test(file.mimetype.toLowerCase());
  if (ok) return cb(null, true);
  cb(new Error('Only image files (jpg/png/gif/webp) are allowed'));
};

// helper: nếu có file thì set req.body.thumbnail = path public
const bindThumbnailToBody = (req, _res, next) => {
  if (req.file) {
    req.body.thumbnail = '/uploads/thumbnails/' + req.file.filename;
  }
  next();
};
/* --------------------------------------------------------------------- */

// IMPORTANT: Specific routes MUST come BEFORE dynamic routes like /:name

// Add movie routes (specific)
router.get('/addMovie', ensureAuthenticated, (req, res) => {
  res.render('mdb/movie/addMovie');
});

router.post(
  '/addMovie',
  ensureAuthenticated,
  upload.single('thumbnail'),
  bindThumbnailToBody,
  handleMovieAdd
);

// Delete and edit routes (specific with :name but with prefix)
router.get('/delete/:name', ensureAuthenticated, deleteMovie);

router.get('/edit/:name', ensureAuthenticated, editMovie);

router.post(
  '/edit/:name',
  ensureAuthenticated,
  upload.single('thumbnail'),
  bindThumbnailToBody,
  editMovieSubmit
);

// Rating routes (specific with suffix)
router.get('/:name/ratings', ensureAuthenticated, getRatings);
router.post('/:name/ratings', ensureAuthenticated, addRating);

// Blog routes (specific with suffix)
router.post('/:name/blog', ensureAuthenticated, getBlog);
router.post('/:name/blog/add', ensureAuthenticated, addBlog);

// Comment routes
router.post('/comment', ensureAuthenticated, addComment);

// List all movies (root path)
router.get('/', ensureAuthenticated, getAllMovies);

// Get single movie details (MUST BE LAST - catches everything else)
router.get('/:name', ensureAuthenticated, getMovie);

module.exports = router;
