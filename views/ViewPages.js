// View Package - Page Classes
// These classes represent the view layer according to the View Package diagram

/**
 * LoginPage - Authentication login page
 * Attributes: username, password, errorMessage, successMessage
 * Methods: validateLogin(), showError(), navigateToSignUp()
 */
class LoginPage {
    constructor() {
        this.username = '';
        this.password = '';
        this.errorMessage = '';
        this.successMessage = '';
    }

    validateLogin() {
        // Validate login inputs
        if (!this.username || !this.password) {
            this.errorMessage = 'Please fill in all fields';
            return false;
        }
        if (this.password.length < 6) {
            this.errorMessage = 'Password must be at least 6 characters';
            return false;
        }
        return true;
    }

    showError(message) {
        this.errorMessage = message;
    }

    navigateToSignUp() {
        return '/auth/signup';
    }
}

/**
 * RegistrationPage - User registration page
 * Attributes: name, email, password, resetPassword, errorMsg
 * Methods: validateInput(), showErrorMessage()
 */
class RegistrationPage {
    constructor() {
        this.name = '';
        this.email = '';
        this.password = '';
        this.resetPassword = ''; // confirmPassword
        this.errorMsg = '';
    }

    validateInput() {
        if (!this.name || !this.email || !this.password || !this.resetPassword) {
            this.errorMsg = 'Please fill in all fields';
            return false;
        }
        if (this.password !== this.resetPassword) {
            this.errorMsg = 'Passwords do not match';
            return false;
        }
        if (this.password.length < 6) {
            this.errorMsg = 'Password must be at least 6 characters';
            return false;
        }
        return true;
    }

    showErrorMessage(message) {
        this.errorMsg = message;
    }
}

/**
 * PasswordResetPage - Password reset page
 * Attributes: newPassword, verificationCode, email, password, showResetForm, showPasswordCodeErrorMessage
 * Methods: validateInput(), showResetForm(), showPasswordCodeError()
 */
class PasswordResetPage {
    constructor() {
        this.newPassword = '';
        this.verificationCode = '';
        this.email = '';
        this.password = '';
        this.showResetForm = false;
        this.showPasswordCodeErrorMessage = '';
    }

    validateInput() {
        if (!this.verificationCode) {
            this.showPasswordCodeErrorMessage = 'Please enter verification code';
            return false;
        }
        if (this.showResetForm && !this.newPassword) {
            this.showPasswordCodeErrorMessage = 'Please enter new password';
            return false;
        }
        return true;
    }

    showResetFormMethod() {
        this.showResetForm = true;
    }

    showPasswordCodeError(message) {
        this.showPasswordCodeErrorMessage = message;
    }
}

/**
 * HomePage - Main home page
 * Attributes: totalUsers, totalMovies, isLoggedIn
 * Methods: showWelcomeMessage(), navigateToLoginPage(), navigateToMovies()
 */
class HomePage {
    constructor() {
        this.totalUsers = 0;
        this.totalMovies = 0;
        this.isLoggedIn = false;
    }

    showWelcomeMessage() {
        return this.isLoggedIn ? 'Welcome back!' : 'Welcome to Movie Database';
    }

    navigateToLoginPage() {
        return '/auth/login';
    }

    navigateToMovies() {
        return '/mdb/movies';
    }
}

/**
 * DashboardPage - User dashboard
 * Attributes: movieCount, movieList, wishList, isAdmin
 * Methods: toggleWishlist(), loadDashboard(), navigateToMovieManagement()
 */
class DashboardPage {
    constructor() {
        this.movieCount = 0;
        this.movieList = [];
        this.wishList = [];
        this.isAdmin = false;
    }

    toggleWishlist(movieId) {
        const index = this.wishList.indexOf(movieId);
        if (index > -1) {
            this.wishList.splice(index, 1);
        } else {
            this.wishList.push(movieId);
        }
    }

    loadDashboard() {
        // Load dashboard data
        console.log('Loading dashboard...');
    }

    navigateToMovieManagement() {
        return '/admin/movies';
    }
}

/**
 * MovieCollectionPage - Movie collection listing
 * Attributes: searchQuery, selectedGenre, sortByYear, movieList
 * Methods: displayMovies(), selectByGenre(), displaySortedList(), sortByRating()
 */
class MovieCollectionPage {
    constructor() {
        this.searchQuery = '';
        this.selectedGenre = '';
        this.sortByYear = false;
        this.movieList = [];
    }

    displayMovies() {
        return this.movieList;
    }

    selectByGenre(genre) {
        this.selectedGenre = genre;
    }

    displaySortedList() {
        return this.sortByYear 
            ? [...this.movieList].sort((a, b) => b.year - a.year)
            : this.movieList;
    }

    sortByRating() {
        return [...this.movieList].sort((a, b) => b.rating - a.rating);
    }
}

/**
 * RecommendationPage - Movie recommendations
 * Attributes: recommendedMovies, trendingMovies, filteredMoviesByRecommendation
 * Methods: showRandomMovies(), fetchUserRecommendations(), sortYourRecommendations()
 */
class RecommendationPage {
    constructor() {
        this.recommendedMovies = [];
        this.trendingMovies = [];
        this.filteredMoviesByRecommendation = [];
    }

    showRandomMovies(count = 6) {
        return this.recommendedMovies.slice(0, count);
    }

    fetchUserRecommendations(userId) {
        console.log(`Fetching recommendations for user ${userId}`);
    }

    sortYourRecommendations() {
        return [...this.recommendedMovies].sort((a, b) => b.score - a.score);
    }
}

/**
 * WatchListPage - User's watchlist
 * Attributes: addedAt, deleteByWishlist, movieDetail
 * Methods: addMovie(), removeMovieFromWatchlist(), navigateToMovieDetail()
 */
class WatchListPage {
    constructor() {
        this.addedAt = new Date();
        this.deleteByWishlist = null;
        this.movieDetail = null;
    }

    addMovie(movie) {
        console.log(`Adding movie ${movie} to watchlist`);
    }

    removeMovieFromWatchlist(movieId) {
        this.deleteByWishlist = movieId;
    }

    navigateToMovieDetail(movieId) {
        return `/mdb/movies/${movieId}`;
    }
}

/**
 * MovieDetailPage - Movie details page
 * Attributes: movieData, reviews, rating, comments, videoDuration, ratingAvg
 * Methods: displayInfo(), loadReview(), playMovie(), displayEditButton(), deleteMovie()
 */
class MovieDetailPage {
    constructor() {
        this.movieData = null;
        this.reviews = [];
        this.rating = 0;
        this.comments = [];
        this.videoDuration = 0;
        this.ratingAvg = 0;
    }

    displayInfo() {
        return this.movieData;
    }

    loadReview() {
        return this.reviews;
    }

    playMovie() {
        console.log('Playing movie...');
    }

    displayEditButton(isOwner) {
        return isOwner;
    }

    deleteMovie(movieId) {
        console.log(`Deleting movie ${movieId}`);
    }
}

/**
 * BlogDetailPage - Blog post details
 * Attributes: blogId, title, content, author
 * Methods: displayInfo(), publishInfo(), addComments(), deleteMovie()
 */
class BlogDetailPage {
    constructor() {
        this.blogId = '';
        this.title = '';
        this.content = '';
        this.author = '';
    }

    displayInfo() {
        return {
            id: this.blogId,
            title: this.title,
            content: this.content,
            author: this.author
        };
    }

    publishInfo() {
        console.log('Publishing blog...');
    }

    addComments(comment) {
        console.log(`Adding comment: ${comment}`);
    }

    deleteMovie() {
        console.log('Deleting blog...');
    }
}

/**
 * RatingPage - Movie rating page
 * Attributes: ratingCount, reviewText, ratingScore
 * Methods: selectRatingYourValue(), submitRatingYourValue(), fetchAllRatings()
 */
class RatingPage {
    constructor() {
        this.ratingCount = 0;
        this.reviewText = '';
        this.ratingScore = 0;
    }

    selectRatingYourValue(score) {
        this.ratingScore = score;
    }

    submitRatingYourValue() {
        console.log(`Submitting rating: ${this.ratingScore}`);
    }

    fetchAllRatings() {
        return this.ratingCount;
    }
}

/**
 * PurchasePage - Movie purchase page
 * Attributes: price, movieDetail, selectedPaymentMethod
 * Methods: selectPaymentMethod(), confirmPurchase(), navigateToBackMovieDetail()
 */
class PurchasePage {
    constructor() {
        this.price = 0;
        this.movieDetail = null;
        this.selectedPaymentMethod = '';
    }

    selectPaymentMethod(method) {
        this.selectedPaymentMethod = method;
    }

    confirmPurchase() {
        console.log('Confirming purchase...');
    }

    navigateToBackMovieDetail() {
        return this.movieDetail ? `/mdb/movies/${this.movieDetail.id}` : '/mdb/movies';
    }
}

/**
 * ManageMoviePage - Admin movie management
 * Attributes: movieName, movieImage, language, releasedAt, videoURL
 * Methods: addNewMovieImage(), navigateToMovieEdit(), uploadMovie(), deleteMovie()
 */
class ManageMoviePage {
    constructor() {
        this.movieName = '';
        this.movieImage = '';
        this.language = '';
        this.releasedAt = new Date();
        this.videoURL = '';
    }

    addNewMovieImage(imageUrl) {
        this.movieImage = imageUrl;
    }

    navigateToMovieEdit(movieId) {
        return `/admin/movies/edit/${movieId}`;
    }

    uploadMovie() {
        console.log('Uploading movie...');
    }

    deleteMovie(movieId) {
        console.log(`Deleting movie ${movieId}`);
    }
}

/**
 * ManageUserPage - Admin user management
 * Attributes: username, email, roleUser
 * Methods: editUserInfo(), deleteUser()
 */
class ManageUserPage {
    constructor() {
        this.username = '';
        this.email = '';
        this.roleUser = 'member';
    }

    editUserInfo(userId, data) {
        console.log(`Editing user ${userId}`, data);
    }

    deleteUser(userId) {
        console.log(`Deleting user ${userId}`);
    }
}

/**
 * NoResultsDisplay - No results component
 * Attributes: searchKeyword
 * Methods: showNoResultsMessage()
 */
class NoResultsDisplay {
    constructor() {
        this.searchKeyword = '';
    }

    showNoResultsMessage() {
        return this.searchKeyword 
            ? `No results found for "${this.searchKeyword}"`
            : 'No results found';
    }
}

/**
 * ErrorMessageDisplay - Error message component
 * Attributes: errorMsg, successMsg, showTextMessage, showErrorMessage
 * Methods: showMessage()
 */
class ErrorMessageDisplay {
    constructor() {
        this.errorMsg = '';
        this.successMsg = '';
        this.showTextMessage = '';
        this.showErrorMessage = '';
    }

    showMessage() {
        if (this.errorMsg || this.showErrorMessage) {
            return this.errorMsg || this.showErrorMessage;
        }
        if (this.successMsg || this.showTextMessage) {
            return this.successMsg || this.showTextMessage;
        }
        return '';
    }
}

// Export all view classes
module.exports = {
    LoginPage,
    RegistrationPage,
    PasswordResetPage,
    HomePage,
    DashboardPage,
    MovieCollectionPage,
    RecommendationPage,
    WatchListPage,
    MovieDetailPage,
    BlogDetailPage,
    RatingPage,
    PurchasePage,
    ManageMoviePage,
    ManageUserPage,
    NoResultsDisplay,
    ErrorMessageDisplay
};
