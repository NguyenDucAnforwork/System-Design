const { Movie } = require('../models/movie')
const { Rating } = require('../models/rating')
const { Wishlist } = require('../models/wishlist')

// RecController (Recommendation Controller) class
class RecController {
    constructor() {
        this.movieRepo = Movie;
        this.ratingRepo = Rating;
        this.wishlistRepo = Wishlist;
    }

    // getRecommendations() - Get movie recommendations for user
    async getRecommendations(userId, limit = 6) {
        try {
            console.log('Getting recommendations for user:', userId);
            
            // Get all movies first
            const allMovies = await this.movieRepo.find({});
            console.log('Total movies in DB:', allMovies.length);
            
            // If no movies at all, return empty
            if (allMovies.length === 0) {
                console.log('No movies found in database');
                return [];
            }
            
            // Get user's ratings and wishlist
            const userRatings = await this.ratingRepo.find({ user: userId }).populate('movie');
            const userWishlist = await this.wishlistRepo.find({ user: userId }).populate('movie');
            
            console.log('User ratings:', userRatings.length);
            console.log('User wishlist:', userWishlist.length);
            
            const preferences = {
                genres: new Set(),
                directors: new Set(),
                languages: new Set(),
                excludedMovieIds: new Set()
            };
            
            // Build preferences from ratings (only highly rated)
            userRatings.forEach(rating => {
                if (rating.movie) {
                    preferences.excludedMovieIds.add(rating.movie._id.toString());
                    if (rating.rating >= 4) {
                        if (rating.movie.genre) preferences.genres.add(rating.movie.genre.toLowerCase());
                        if (rating.movie.director) preferences.directors.add(rating.movie.director.toLowerCase());
                        if (rating.movie.language) preferences.languages.add(rating.movie.language.toLowerCase());
                    }
                }
            });
            
            // Build preferences from wishlist
            userWishlist.forEach(item => {
                if (item.movie) {
                    preferences.excludedMovieIds.add(item.movie._id.toString());
                    if (item.movie.genre) preferences.genres.add(item.movie.genre.toLowerCase());
                    if (item.movie.director) preferences.directors.add(item.movie.director.toLowerCase());
                    if (item.movie.language) preferences.languages.add(item.movie.language.toLowerCase());
                }
            });
            
            console.log('Preferences:', {
                genres: Array.from(preferences.genres),
                directors: Array.from(preferences.directors),
                languages: Array.from(preferences.languages),
                excluded: preferences.excludedMovieIds.size
            });
            
            // Filter out already rated/wishlisted movies
            const candidateMovies = allMovies.filter(movie => 
                !preferences.excludedMovieIds.has(movie._id.toString())
            );
            
            console.log('Candidate movies (not rated/wishlisted):', candidateMovies.length);
            
            // If user has preferences, score movies
            const hasPreferences = preferences.genres.size > 0 || preferences.directors.size > 0 || preferences.languages.size > 0;
            
            if (hasPreferences && candidateMovies.length > 0) {
                // Score based on preferences
                const scoredMovies = candidateMovies.map(movie => {
                    let score = 0;
                    
                    if (movie.genre && preferences.genres.has(movie.genre.toLowerCase())) {
                        score += 3;
                    }
                    
                    if (movie.director && preferences.directors.has(movie.director.toLowerCase())) {
                        score += 2;
                    }
                    
                    if (movie.language && preferences.languages.has(movie.language.toLowerCase())) {
                        score += 1;
                    }
                    
                    if (movie.releaseDate) {
                        const releaseYear = new Date(movie.releaseDate).getFullYear();
                        const currentYear = new Date().getFullYear();
                        const yearDiff = currentYear - releaseYear;
                        if (yearDiff <= 5) score += 0.5;
                    }
                    
                    return { movie, score };
                });
                
                // Sort by score and take top recommendations
                const recommendations = scoredMovies
                    .sort((a, b) => b.score - a.score)
                    .slice(0, limit)
                    .map(item => item.movie);
                
                console.log('Scored recommendations:', recommendations.length);
                return recommendations;
            }
            
            // No preferences or no candidates - return recent movies
            console.log('Returning recent movies (no preferences or all movies rated/wishlisted)');
            const recentMovies = candidateMovies.length > 0 
                ? candidateMovies.sort((a, b) => {
                    const dateA = a.releaseDate ? new Date(a.releaseDate) : new Date(0);
                    const dateB = b.releaseDate ? new Date(b.releaseDate) : new Date(0);
                    return dateB - dateA;
                  }).slice(0, limit)
                : allMovies.sort((a, b) => {
                    const dateA = a.releaseDate ? new Date(a.releaseDate) : new Date(0);
                    const dateB = b.releaseDate ? new Date(b.releaseDate) : new Date(0);
                    return dateB - dateA;
                  }).slice(0, limit);
            
            console.log('Returning movies:', recentMovies.length);
            return recentMovies;
            
        } catch (error) {
            console.error('Error getting recommendations:', error);
            // Fallback: try to get any movies
            try {
                const fallbackMovies = await this.movieRepo.find({}).limit(limit);
                console.log('Fallback: returning', fallbackMovies.length, 'movies');
                return fallbackMovies;
            } catch (fallbackError) {
                console.error('Fallback also failed:', fallbackError);
                return [];
            }
        }
    }

    // analyzeServices() - Analyze recommendation services
    async analyzeServices(userId) {
        const recommendations = await this.getRecommendations(userId, 10);
        return {
            count: recommendations.length,
            movies: recommendations
        };
    }
}

const recController = new RecController();

// Content-based filtering recommendation system
const getMovieRecommendations = async (userId, limit = 6) => {
    try {
        // Get user's ratings and wishlist to understand preferences
        const userRatings = await Rating.find({ user: userId }).populate('movie')
        const userWishlist = await Wishlist.find({ user: userId }).populate('movie')
        
        // Extract preferred genres, directors, and languages
        const preferences = {
            genres: new Set(),
            directors: new Set(),
            languages: new Set(),
            excludedMovieIds: new Set()
        }
        
        // Analyze user ratings (prefer highly rated movies) and collect excluded IDs
        userRatings.forEach(rating => {
            if (rating.movie) {
                preferences.excludedMovieIds.add(rating.movie._id.toString())
                if (rating.rating >= 4) { // High rating movies
                    if (rating.movie.genre) preferences.genres.add(rating.movie.genre.toLowerCase())
                    if (rating.movie.director) preferences.directors.add(rating.movie.director.toLowerCase())
                    if (rating.movie.language) preferences.languages.add(rating.movie.language.toLowerCase())
                }
            }
        })
        
        // Analyze wishlist and collect excluded IDs
        userWishlist.forEach(item => {
            if (item.movie) {
                preferences.excludedMovieIds.add(item.movie._id.toString())
                if (item.movie.genre) preferences.genres.add(item.movie.genre.toLowerCase())
                if (item.movie.director) preferences.directors.add(item.movie.director.toLowerCase())
                if (item.movie.language) preferences.languages.add(item.movie.language.toLowerCase())
            }
        })
        
        // Get all movies excluding those already rated or in wishlist
        const allMovies = await Movie.find({
            _id: { $nin: Array.from(preferences.excludedMovieIds) }
        })
        
        // Score movies based on preferences
        const scoredMovies = allMovies.map(movie => {
            let score = 0
            
            // Genre matching (weight: 3)
            if (movie.genre && preferences.genres.has(movie.genre.toLowerCase())) {
                score += 3
            }
            
            // Director matching (weight: 2)
            if (movie.director && preferences.directors.has(movie.director.toLowerCase())) {
                score += 2
            }
            
            // Language matching (weight: 1)
            if (movie.language && preferences.languages.has(movie.language.toLowerCase())) {
                score += 1
            }
            
            // Popularity boost based on release date (newer movies get slight boost)
            if (movie.releaseDate) {
                const releaseYear = new Date(movie.releaseDate).getFullYear()
                const currentYear = new Date().getFullYear()
                const yearDiff = currentYear - releaseYear
                if (yearDiff <= 5) score += 0.5 // Recent movies get small boost
            }
            
            return { movie, score }
        })
        
        // Sort by score and return top recommendations
        const recommendations = scoredMovies
            .filter(item => item.score > 0) // Only return movies with some relevance
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map(item => item.movie)
        
        // If no scored recommendations, return popular recent movies (but still exclude user's movies)
        if (recommendations.length < limit) {
            const fallbackMovies = await Movie.find({
                _id: { $nin: Array.from(preferences.excludedMovieIds) }
            })
            .sort({ releaseDate: -1 }) // Sort by newest first
            .limit(limit - recommendations.length)
            
            recommendations.push(...fallbackMovies)
        }
        
        // Remove duplicates based on _id and limit final results
        const uniqueRecommendations = recommendations.filter((movie, index, self) => 
            index === self.findIndex(m => m._id.toString() === movie._id.toString())
        ).slice(0, limit)
        
        return uniqueRecommendations
        
    } catch (error) {
        console.error('Error getting recommendations:', error)
        // Fallback: return recent movies
        return await Movie.find({}).sort({ releaseDate: -1 }).limit(limit)
    }
}

// Get trending movies (most rated recently)
const getTrendingMovies = async (limit = 4) => {
    try {
        console.log('Getting trending movies...');
        
        // Try to get movies with recent ratings
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        
        const trendingMovies = await Rating.aggregate([
            {
                $match: {
                    createdAt: { $gte: oneMonthAgo }
                }
            },
            {
                $group: {
                    _id: '$movie',
                    ratingCount: { $sum: 1 },
                    avgRating: { $avg: '$rating' }
                }
            },
            {
                $sort: { ratingCount: -1, avgRating: -1 }
            },
            {
                $limit: limit
            },
            {
                $lookup: {
                    from: 'movies',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'movie'
                }
            },
            {
                $unwind: '$movie'
            }
        ]);
        
        console.log('Trending from aggregation:', trendingMovies.length);
        
        if (trendingMovies.length > 0) {
            return trendingMovies.map(item => ({
                ...item.movie,
                trendingStats: {
                    ratingCount: item.ratingCount,
                    avgRating: Math.round(item.avgRating * 10) / 10
                }
            }));
        }
        
        // Fallback: return recent movies if no trending found
        console.log('No trending found, returning recent movies');
        const recentMovies = await Movie.find({})
            .sort({ releaseDate: -1 })
            .limit(limit);
        
        console.log('Recent movies found:', recentMovies.length);
        return recentMovies;
        
    } catch (error) {
        console.error('Error getting trending movies:', error);
        // Last fallback: just get any movies
        try {
            const anyMovies = await Movie.find({}).limit(limit);
            console.log('Fallback: returning any movies:', anyMovies.length);
            return anyMovies;
        } catch (fallbackError) {
            console.error('All fallbacks failed:', fallbackError);
            return [];
        }
    }
}

const renderRecommendations = async (req, res) => {
    try {
        console.log('=== Recommendations Debug ===');
        console.log('User:', req.user.username);
        
        const userId = req.user._id;
        
        // Use RecController instance method
        const recommendations = await recController.getRecommendations(userId, 6);
        const trending = await getTrendingMovies(4);
        
        console.log('Recommendations found:', recommendations.length);
        console.log('Recommendations:', recommendations.map(m => ({
            name: m.name,
            year: m.releaseDate ? new Date(m.releaseDate).getFullYear() : null,
            genre: m.genre,
            language: m.language
        })));
        
        console.log('Trending found:', trending.length);
        console.log('Trending:', trending.map(m => ({
            name: m.name,
            year: m.releaseDate ? new Date(m.releaseDate).getFullYear() : null,
            stats: m.trendingStats
        })));
        
        res.render('mdb/movie/recommendations', {
            user: req.user,
            recommendations,
            trending
        });
    } catch (error) {
        console.error('Error in renderRecommendations:', error);
        req.flash('error', 'Error loading recommendations');
        res.redirect('/mdb/');
    }
}

module.exports = {
    getMovieRecommendations,
    getTrendingMovies,
    renderRecommendations,
    RecController,
    recController
}