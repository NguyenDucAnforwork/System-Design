const { Movie } = require('../models/movie')
const { Rating } = require('../models/rating')
const { Wishlist } = require('../models/wishlist')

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
        const oneMonthAgo = new Date()
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
        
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
        ])
        
        return trendingMovies.map(item => ({
            ...item.movie,
            trendingStats: {
                ratingCount: item.ratingCount,
                avgRating: Math.round(item.avgRating * 10) / 10
            }
        }))
    } catch (error) {
        console.error('Error getting trending movies:', error)
        return await Movie.find({}).sort({ releaseDate: -1 }).limit(limit)
    }
}

const renderRecommendations = async (req, res) => {
    try {
        console.log('=== Recommendations Debug ===');
        console.log('User:', req.user.username);
        
        const userId = req.user._id
        const recommendations = await getMovieRecommendations(userId, 6)
        const trending = await getTrendingMovies(4)
        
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
        })
    } catch (error) {
        console.error('Error in renderRecommendations:', error)
        req.flash('error', 'Error loading recommendations')
        res.redirect('/mdb/')
    }
}

module.exports = {
    getMovieRecommendations,
    getTrendingMovies,
    renderRecommendations
}