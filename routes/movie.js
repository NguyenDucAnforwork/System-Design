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

router.get('/addMovie', ensureAuthenticated, (req, res) => {
  res.render('mdb/movie/addMovie');
});

// ⬇️ nhận file 'thumbnail' khi thêm mới
router.post(
  '/addMovie',
  ensureAuthenticated,
  upload.single('thumbnail'),
  bindThumbnailToBody,
  handleMovieAdd
);

router.get('/', ensureAuthenticated, getAllMovies); // GET request cua mdb/movies
router.get('/:name', ensureAuthenticated, getMovie);
router.get('/delete/:name', ensureAuthenticated, deleteMovie); // GET request cua mdb/movies/delete/<movie_name>

router.get('/edit/:name', ensureAuthenticated, editMovie);

// ⬇️ nhận file 'thumbnail' khi chỉnh sửa
router.post(
  '/edit/:name',
  ensureAuthenticated,
  upload.single('thumbnail'),
  bindThumbnailToBody,
  editMovieSubmit
);

router.get('/:name/ratings', ensureAuthenticated, getRatings);
router.post('/:name/ratings', ensureAuthenticated, addRating);

router.post('/:name/blog', ensureAuthenticated, getBlog);
router.post('/:name/blog/add', ensureAuthenticated, addBlog);

router.post('/comment', ensureAuthenticated, addComment);

module.exports = router;
