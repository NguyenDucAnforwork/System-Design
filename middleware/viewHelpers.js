// View Helpers Middleware
// This middleware makes View Page classes available to all EJS templates

const viewPages = require('../views/ViewPages');

/**
 * Middleware to inject view page helpers into res.locals
 * Makes view classes available in all EJS templates
 */
const viewHelpersMiddleware = (req, res, next) => {
    // Inject all view page classes
    res.locals.ViewPages = viewPages;
    
    // Create instances with user context
    res.locals.loginPage = new viewPages.LoginPage();
    res.locals.registrationPage = new viewPages.RegistrationPage();
    res.locals.passwordResetPage = new viewPages.PasswordResetPage();
    res.locals.homePage = new viewPages.HomePage();
    res.locals.dashboardPage = new viewPages.DashboardPage();
    res.locals.movieCollectionPage = new viewPages.MovieCollectionPage();
    res.locals.recommendationPage = new viewPages.RecommendationPage();
    res.locals.watchListPage = new viewPages.WatchListPage();
    res.locals.movieDetailPage = new viewPages.MovieDetailPage();
    res.locals.blogDetailPage = new viewPages.BlogDetailPage();
    res.locals.ratingPage = new viewPages.RatingPage();
    res.locals.purchasePage = new viewPages.PurchasePage();
    res.locals.manageMoviePage = new viewPages.ManageMoviePage();
    res.locals.manageUserPage = new viewPages.ManageUserPage();
    res.locals.noResultsDisplay = new viewPages.NoResultsDisplay();
    res.locals.errorMessageDisplay = new viewPages.ErrorMessageDisplay();
    
    // Set user context
    if (req.user) {
        res.locals.homePage.isLoggedIn = true;
        res.locals.dashboardPage.isAdmin = req.user.role === 'administrator';
    }
    
    next();
};

module.exports = viewHelpersMiddleware;
