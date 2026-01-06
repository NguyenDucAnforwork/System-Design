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
    },
    removeCount: { // From diagram - track removal count
        type: Number,
        default: 0
    }
})

// Prevent duplicate entries (one user can add same movie only once)
wishlistSchema.index({ user: 1, movie: 1 }, { unique: true })

// WishList methods from diagram
wishlistSchema.methods.addItem = function(movieId) {
    // Add item to wishlist
    this.movie = movieId;
    this.addedAt = Date.now();
    return this.save();
};

wishlistSchema.methods.removeItem = function() {
    // Remove item from wishlist and increment removeCount
    this.removeCount += 1;
    return this.deleteOne();
};

const Wishlist = mongoose.model('Wishlist', wishlistSchema)

module.exports = { Wishlist }