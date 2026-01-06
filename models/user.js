const mongoose = require('mongoose')
const Schema = mongoose.Schema

// Base User Schema
const UserSchema = new Schema({
    username: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    passwordHash: { // Alias for password (diagram shows passwordHash)
        type: String,
        get: function() { return this.password; },
        set: function(v) { this.password = v; }
    },
    email: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['member', 'administrator'],
        default: 'member'
    }
})

// User model methods (from diagram)
UserSchema.methods.login = function(username, password) {
    // Login logic
    return this.username === username && this.password === password;
};

const User = mongoose.model('User', UserSchema)

// Member class (extends User conceptually)
class Member {
    constructor(userData) {
        this.userData = { ...userData, role: 'member' };
    }

    async save() {
        const user = new User(this.userData);
        return await user.save();
    }

    // Member-specific methods from diagram
    addToWishlist(movieId) {
        // Logic for adding to wishlist
        console.log(`Member ${this.userData.username} adding movie ${movieId} to wishlist`);
        return true;
    }

    addToWishlistMovie(movieId) {
        // Alias method from diagram
        return this.addToWishlist(movieId);
    }

    purchaseMovie(movieId) {
        // Logic for purchasing movie
        console.log(`Member ${this.userData.username} purchasing movie ${movieId}`);
        return true;
    }

    rateMovie(movieId, rating) {
        // Logic for rating movie
        console.log(`Member ${this.userData.username} rating movie ${movieId} with ${rating} stars`);
        return true;
    }
}

// Administrator class (extends User conceptually)
class Administrator {
    constructor(userData) {
        this.userData = { ...userData, role: 'administrator' };
    }

    async save() {
        const user = new User(this.userData);
        return await user.save();
    }

    // Administrator-specific methods from diagram
    deleteUser(userId) {
        // Logic for deleting user
        console.log(`Administrator ${this.userData.username} deleting user ${userId}`);
        return true;
    }

    addMovie(movieData) {
        // Logic for adding movie
        console.log(`Administrator ${this.userData.username} adding movie`);
        return true;
    }

    deleteMovie(movieId) {
        // Logic for deleting movie
        console.log(`Administrator ${this.userData.username} deleting movie ${movieId}`);
        return true;
    }

    updateMovie(movieId, movieData) {
        // Logic for updating movie
        console.log(`Administrator ${this.userData.username} updating movie ${movieId}`);
        return true;
    }

    manageUsers() {
        // Logic for managing users
        console.log(`Administrator ${this.userData.username} managing users`);
        return true;
    }

    manageMovies() {
        // Logic for managing movies
        console.log(`Administrator ${this.userData.username} managing movies`);
        return true;
    }
}

module.exports = { User, UserSchema, Member, Administrator }