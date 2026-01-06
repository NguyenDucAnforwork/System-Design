const mongoose = require('mongoose')
const Schema = mongoose.Schema

const MovieSchema = new Schema({
    title: { // Added from diagram
        type: String,
        get: function() { return this.name; },
        set: function(v) { this.name = v; }
    },
    name: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    language: {
        type: String,
        required: true
    },
    releaseDate: {
        type: Date,
        required: true
    },
    videoUrl: {
        type: String,
        required: false
    },
    thumbnail: { 
        type: String, 
        required: false 
    },
})

// Movie methods from diagram
MovieSchema.methods.show = function() {
    // Show movie details
    return {
        title: this.name,
        name: this.name,
        duration: this.duration,
        language: this.language,
        releaseDate: this.releaseDate,
        videoUrl: this.videoUrl,
        thumbnail: this.thumbnail
    };
};

const Movie = mongoose.model('Movie', MovieSchema)

module.exports = { Movie, MovieSchema }