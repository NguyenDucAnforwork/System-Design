const { Wishlist } = require('../models/wishlist')
const { Movie } = require('../models/movie')

const addToWishlist = async (req, res) => {
    try {
        const { movieId } = req.params
        const userId = req.user._id

        // Check if already in wishlist
        const existingWishlist = await Wishlist.findOne({ user: userId, movie: movieId })
        
        if (existingWishlist) {
            req.flash('info', 'Movie is already in your wishlist!')
            return res.redirect('back')
        }

        // Add to wishlist
        const wishlistItem = new Wishlist({
            user: userId,
            movie: movieId
        })

        await wishlistItem.save()
        req.flash('success', 'Movie added to wishlist!')
        res.redirect('back')

    } catch (error) {
        console.error(error)
        req.flash('error', 'Error adding to wishlist')
        res.redirect('back')
    }
}

const removeFromWishlist = async (req, res) => {
    try {
        const { movieId } = req.params
        const userId = req.user._id

        await Wishlist.findOneAndDelete({ user: userId, movie: movieId })
        req.flash('success', 'Movie removed from wishlist!')
        res.redirect('back')

    } catch (error) {
        console.error(error)
        req.flash('error', 'Error removing from wishlist')
        res.redirect('back')
    }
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
    try {
        const wishlistItem = await Wishlist.findOne({ user: userId, movie: movieId })
        return !!wishlistItem
    } catch (error) {
        console.error(error)
        return false
    }
}

module.exports = {
    addToWishlist,
    removeFromWishlist,
    getUserWishlist,
    checkWishlistStatus
}