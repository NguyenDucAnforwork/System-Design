const { Wishlist } = require('../models/wishlist')
const { Movie } = require('../models/movie')

// WishlistController class
class WishlistController {
    constructor() {
        this.wishlistRepo = Wishlist; // WishlistRepository
    }

    // addToWishlistMovie() - Add movie to wishlist
    async addToWishlistMovie(req, res) {
        try {
            const { movieId } = req.params;
            const userId = req.user._id;

            const existingWishlist = await this.wishlistRepo.findOne({ user: userId, movie: movieId });
            
            if (existingWishlist) {
                req.flash('info', 'Movie is already in your wishlist!');
                return res.redirect('back');
            }

            const wishlistItem = new this.wishlistRepo({
                user: userId,
                movie: movieId
            });

            await wishlistItem.save();
            req.flash('success', 'Movie added to wishlist!');
            res.redirect('back');
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error adding to wishlist');
            res.redirect('back');
        }
    }

    // checkWishlistMovie() - Check if movie is in wishlist
    async checkWishlistMovie(userId, movieId) {
        try {
            const wishlistItem = await this.wishlistRepo.findOne({ user: userId, movie: movieId });
            return !!wishlistItem;
        } catch (error) {
            console.error(error);
            return false;
        }
    }

    // deleteWishlistByUser() - Remove movie from wishlist
    async deleteWishlistByUser(req, res) {
        try {
            const { movieId } = req.params;
            const userId = req.user._id;

            await this.wishlistRepo.findOneAndDelete({ user: userId, movie: movieId });
            req.flash('success', 'Movie removed from wishlist!');
            res.redirect('back');
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error removing from wishlist');
            res.redirect('back');
        }
    }
}

const wishlistController = new WishlistController();

const addToWishlist = async (req, res) => {
    await wishlistController.addToWishlistMovie(req, res);
}

const removeFromWishlist = async (req, res) => {
    await wishlistController.deleteWishlistByUser(req, res);
}

const getUserWishlist = async (req, res) => {
    try {
        const userId = req.user._id
        
        const wishlistItems = await Wishlist.find({ user: userId })
            .populate('movie')
            .sort({ addedAt: -1 })

        res.render('mdb/movie/wishlist', { 
            wishlistItems, 
            user: req.user 
        })

    } catch (error) {
        console.error(error)
        req.flash('error', 'Error loading wishlist')
        res.redirect('/mdb/')
    }
}

const checkWishlistStatus = async (userId, movieId) => {
    return await wishlistController.checkWishlistMovie(userId, movieId);
}

module.exports = {
    addToWishlist,
    removeFromWishlist,
    getUserWishlist,
    checkWishlistStatus,
    WishlistController,
    wishlistController
}