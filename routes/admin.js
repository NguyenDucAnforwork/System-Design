const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const userController = require('../controllers/user');
const movieController = require('../controllers/movie');
const multer = require('multer');
const path = require('path');

// Multer configuration for thumbnail uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/thumbnails/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'thumbnail-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed (jpeg, jpg, png, webp)'));
    }
});

// Middleware to check if user is admin
function isAdmin(req, res, next) {
    if (req.isAuthenticated() && req.user.username === 'admin') {
        return next();
    }
    req.flash('error', 'You do not have permission to access this page.');
    res.redirect('/mdb');
}

// Dashboard
router.get('/', isAdmin, async (req, res) => {
    try {
        await adminController.getDashboard(req, res);
    } catch (err) {
        console.error('Error loading admin dashboard:', err);
        req.flash('error', 'Error loading dashboard');
        res.redirect('/mdb');
    }
});

// ===== USER MANAGEMENT ROUTES =====

// Get all users
router.get('/users', isAdmin, async (req, res) => {
    try {
        await userController.getAllUsers(req, res);
    } catch (err) {
        console.error('Error fetching users:', err);
        req.flash('error', 'Error fetching users');
        res.redirect('/admin');
    }
});

// Get edit user form
router.get('/users/edit/:id', isAdmin, async (req, res) => {
    try {
        await userController.getUserEdit(req, res);
    } catch (err) {
        console.error('Error fetching user for edit:', err);
        req.flash('error', 'Error fetching user');
        res.redirect('/admin/users');
    }
});

// Update user
router.post('/users/edit/:id', isAdmin, async (req, res) => {
    try {
        await userController.updateUser(req, res);
    } catch (err) {
        console.error('Error updating user:', err);
        req.flash('error', 'Error updating user');
        res.redirect('/admin/users');
    }
});

// Delete user
router.post('/users/delete/:id', isAdmin, async (req, res) => {
    try {
        await userController.deleteUser(req, res);
    } catch (err) {
        console.error('Error deleting user:', err);
        req.flash('error', 'Error deleting user');
        res.redirect('/admin/users');
    }
});

// ===== MOVIE MANAGEMENT ROUTES =====

// Get all movies
router.get('/movies', isAdmin, async (req, res) => {
    try {
        await movieController.getAllMoviesAdmin(req, res);
    } catch (err) {
        console.error('Error fetching movies:', err);
        req.flash('error', 'Error fetching movies');
        res.redirect('/admin');
    }
});

// Get add movie form
router.get('/movies/add', isAdmin, async (req, res) => {
    try {
        await movieController.getAddMovieForm(req, res);
    } catch (err) {
        console.error('Error loading add movie form:', err);
        req.flash('error', 'Error loading form');
        res.redirect('/admin/movies');
    }
});

// Add new movie
router.post('/movies/add', isAdmin, upload.single('thumbnail'), async (req, res) => {
    try {
        await movieController.handleMovieAdd(req, res);
    } catch (err) {
        console.error('Error adding movie:', err);
        req.flash('error', 'Error adding movie');
        res.redirect('/admin/movies/add');
    }
});

// Get edit movie form
router.get('/movies/edit/:id', isAdmin, async (req, res) => {
    try {
        await movieController.editMovie(req, res);
    } catch (err) {
        console.error('Error fetching movie for edit:', err);
        req.flash('error', 'Error fetching movie');
        res.redirect('/admin/movies');
    }
});

// Update movie
router.post('/movies/edit/:id', isAdmin, upload.single('thumbnail'), async (req, res) => {
    try {
        await movieController.editMovieSubmit(req, res);
    } catch (err) {
        console.error('Error updating movie:', err);
        req.flash('error', 'Error updating movie');
        res.redirect('/admin/movies');
    }
});

// Delete movie
router.post('/movies/delete/:id', isAdmin, async (req, res) => {
    try {
        await movieController.deleteMovie(req, res);
    } catch (err) {
        console.error('Error deleting movie:', err);
        req.flash('error', 'Error deleting movie');
        res.redirect('/admin/movies');
    }
});

module.exports = router;
