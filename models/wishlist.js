const mongoose = require('mongoose')

const wishlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true
    },
    addedAt: {
        type: Date,
        default: Date.now
    }
})

// Prevent duplicate entries (one user can add same movie only once)
wishlistSchema.index({ user: 1, movie: 1 }, { unique: true })

const Wishlist = mongoose.model('Wishlist', wishlistSchema)

module.exports = { Wishlist }