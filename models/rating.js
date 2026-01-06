const mongoose = require('mongoose')
const Schema = mongoose.Schema

const { UserSchema } = require('./user')
const { MovieSchema } = require('./movie')

const RatingSchema = new Schema({
    reviewText: { // From diagram
        type: String,
        get: function() { return this.review; },
        set: function(v) { this.review = v; }
    },
    rating: {
        type: Number,
        required: true
    },
    ratedScore: { // Alias for rating (from diagram)
        type: Number,
        get: function() { return this.rating; },
        set: function(v) { this.rating = v; }
    },
    review: {
        type: String,
        required: false
    },
    user: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    movie: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'Movie'
    },
    updatedDate: { // From diagram (alias for updatedAt)
        type: Date,
        get: function() { return this.updatedAt; }
    }
}, {
    timestamps: true  // This adds createdAt and updatedAt automatically
})

// Rating methods from diagram
RatingSchema.methods.addRatings = function(score, reviewText) {
    // Add or update rating
    this.rating = score;
    this.ratedScore = score;
    this.review = reviewText;
    this.reviewText = reviewText;
    return this.save();
};

RatingSchema.methods.updateScore = function(newScore) {
    // Update rating score
    this.rating = newScore;
    this.ratedScore = newScore;
    return this.save();
};

const Rating = mongoose.model('Rating', RatingSchema)

module.exports = { RatingSchema, Rating }