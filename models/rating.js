const mongoose = require('mongoose')
const Schema = mongoose.Schema

const { UserSchema } = require('./user')
const { MovieSchema } = require('./movie')

const RatingSchema = new Schema({
    rating: {
        type: Number,
        required: true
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
    }
}, {
    timestamps: true  // This adds createdAt and updatedAt automatically
})

const Rating = mongoose.model('Rating', RatingSchema)

module.exports = { RatingSchema, Rating }