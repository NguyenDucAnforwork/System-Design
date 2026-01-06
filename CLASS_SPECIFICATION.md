# 4.2 Class Specification Design

## 4.2.1 Model Package

### 4.2.1.1 BaseEntity

#### Description
An abstract base class providing common attributes for all domain entities. This class is implicitly implemented through Mongoose Schema's built-in functionality.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| id | String | protected | Unique identifier for the entity (MongoDB _id). |
| createdAt | Date | protected | Timestamp marking creation time. |
| updatedAt | Date | protected | Timestamp of the last update. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| (No public methods defined) | - | - | - | Base class holds shared attributes only. |

---

### 4.2.1.2 User

#### Description
Represents a user in the system with authentication and authorization capabilities. This is the base class for Member and Administrator.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| username | String | public | Unique username for login. |
| password | String | private | Encrypted password for authentication. |
| passwordHash | String | private | Alias for password attribute (from diagram). |
| email | String | public | User's email address. |
| name | String | public | User's full name. |
| role | String | public | User role: 'member' or 'administrator'. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| login() | username: String, password: String | Boolean | public | Authenticates user credentials and returns success status. |

---

### 4.2.1.3 Member

#### Description
Represents a regular member user who can interact with movies, ratings, and wishlists. Extends User with member-specific functionality.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userData | Object | private | Inherited user data with role='member'. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addToWishlist() | movieId: String | Boolean | public | Adds a movie to user's wishlist. |
| addToWishlistMovie() | movieId: String | Boolean | public | Alias method for addToWishlist(). |
| purchaseMovie() | movieId: String | Boolean | public | Processes movie purchase for the member. |
| rateMovie() | movieId: String, rating: Number | Boolean | public | Submits a rating for a movie. |
| save() | - | Promise<User> | public | Saves member data to database. |

---

### 4.2.1.4 Administrator

#### Description
Represents an administrator user with elevated privileges for managing users and movies. Extends User with admin-specific functionality.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userData | Object | private | Inherited user data with role='administrator'. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| deleteUser() | userId: String | Boolean | public | Removes a user from the system. |
| addMovie() | movieData: Object | Boolean | public | Adds a new movie to the database. |
| deleteMovie() | movieId: String | Boolean | public | Removes a movie from the system. |
| updateMovie() | movieId: String, movieData: Object | Boolean | public | Updates movie information. |
| manageUsers() | - | Boolean | public | Accesses user management interface. |
| manageMovies() | - | Boolean | public | Accesses movie management interface. |
| save() | - | Promise<User> | public | Saves administrator data to database. |

---

### 4.2.1.5 Movie

#### Description
Represents a movie entity with all its details including title, duration, release date, and video URL.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| title | String | public | Movie title (alias for name). |
| name | String | public | Movie name (primary identifier). |
| duration | Number | public | Movie duration in minutes. |
| language | String | public | Movie language. |
| releaseDate | Date | public | Date when movie was released. |
| videoUrl | String | public | URL to movie video stream. |
| thumbnail | String | public | URL to movie thumbnail image. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| show() | - | Object | public | Returns complete movie details as an object. |

---

### 4.2.1.6 Rating

#### Description
Represents a user's rating and review for a movie. Tracks both numerical score and text review.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| reviewText | String | public | User's written review (alias for review). |
| rating | Number | public | Numerical rating score (1-5). |
| ratedScore | Number | public | Alias for rating attribute. |
| review | String | public | Text content of the review. |
| user | ObjectId | public | Reference to User who created rating. |
| movie | ObjectId | public | Reference to Movie being rated. |
| updatedDate | Date | public | Timestamp of last update (alias for updatedAt). |
| createdAt | Date | public | Timestamp when rating was created. |
| updatedAt | Date | public | Timestamp when rating was last modified. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addRatings() | score: Number, reviewText: String | Promise<Rating> | public | Creates or updates a rating with score and review text. |
| updateScore() | newScore: Number | Promise<Rating> | public | Updates only the rating score. |

---

### 4.2.1.7 WishList

#### Description
Represents a user's wishlist containing movies they want to watch later. Tracks when items were added and removed.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| user | ObjectId | public | Reference to User who owns wishlist. |
| movie | ObjectId | public | Reference to Movie in wishlist. |
| addedAt | Date | public | Timestamp when movie was added. |
| removeCount | Number | public | Counter tracking how many times item was removed. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addItem() | movieId: String | Promise<WishList> | public | Adds a movie to the wishlist. |
| removeItem() | - | Promise | public | Removes movie from wishlist and increments removeCount. |

---

### 4.2.1.8 Blog

#### Description
Represents a blog post associated with a movie, written by a user. Contains title and content.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| title | String | public | Blog post title. |
| content | String | public | Full text content of blog post. |
| user | UserSchema | public | Embedded user data (author). |
| movie | MovieSchema | public | Embedded movie data (subject). |
| createdAt | Date | public | Timestamp when blog was created. |
| updatedAt | Date | public | Timestamp when blog was last modified. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| publish() | - | Promise<Blog> | public | Publishes the blog post and saves to database. |

---

### 4.2.1.9 Comment

#### Description
Represents a comment on a blog post. Links a user's comment to a specific blog entry.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| comment | String | public | Text content of the comment. |
| user | UserSchema | public | Embedded user data (commenter). |
| blog | ObjectId | public | Reference to Blog being commented on. |
| date | Date | public | Timestamp of comment creation (alias for createdAt). |
| createdAt | Date | public | Timestamp when comment was created. |
| updatedAt | Date | public | Timestamp when comment was last modified. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| edit() | newContent: String | Promise<Comment> | public | Updates comment content with new text. |

---

### 4.2.1.10 Purchase

#### Description
Represents a movie purchase transaction. Tracks user, movie, payment details, and transaction status.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| user | ObjectId | public | Reference to User who made purchase. |
| movie | ObjectId | public | Reference to Movie that was purchased. |
| price | Number | public | Amount paid for the movie. |
| purchaseDate | Date | public | Timestamp when purchase was made. |
| status | String | public | Transaction status: 'pending', 'completed', or 'failed'. |
| paymentMethod | String | public | Payment method used: 'credit_card', 'paypal', or 'wallet'. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| (No public methods defined) | - | - | - | Data model for storing purchase records. |

---

### 4.2.1.11 IPaymentStrategy (Interface)

#### Description
An interface defining the contract for payment strategy implementations. Part of the Strategy design pattern.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| (No attributes) | - | - | Interface defines behavior only. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| pay() | amount: Number | Object | public | Abstract method that must be implemented by concrete strategies. Processes payment and returns result. |

---

### 4.2.1.12 CreditCardStrategy

#### Description
Concrete implementation of IPaymentStrategy for credit card payments.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| (No attributes) | - | - | Stateless strategy implementation. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| pay() | amount: Number | Object | public | Processes credit card payment and returns success status with payment details. |

---

### 4.2.1.13 PayPalStrategy

#### Description
Concrete implementation of IPaymentStrategy for PayPal payments.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| (No attributes) | - | - | Stateless strategy implementation. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| pay() | amount: Number | Object | public | Processes PayPal payment and returns success status with payment details. |

---

### 4.2.1.14 INotificationService (Interface)

#### Description
An interface defining the contract for notification service implementations.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| (No attributes) | - | - | Interface defines behavior only. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| sendNotification() | user: User, message: String | void | public | Abstract method that must be implemented to send notifications to users. |

---

## Summary

The Model package contains 14 classes implementing the domain logic:
- **Base Classes**: BaseEntity (implicit), User
- **User Types**: Member, Administrator  
- **Core Entities**: Movie, Rating, WishList, Blog, Comment, Purchase
- **Interfaces**: IPaymentStrategy, INotificationService
- **Strategy Implementations**: CreditCardStrategy, PayPalStrategy

All classes follow the specification from the package diagram and maintain consistency with MongoDB/Mongoose patterns while implementing object-oriented design principles including inheritance, encapsulation, and the Strategy pattern.

---

## 4.2.2 View Package

### 4.2.2.1 LoginPage

#### Description
Represents the authentication login page where users enter credentials to access the system.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| username | String | public | User's username input. |
| password | String | public | User's password input. |
| errorMessage | String | public | Error message to display on validation failure. |
| successMessage | String | public | Success message after successful login. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| validateLogin() | - | Boolean | public | Validates username and password inputs before submission. |
| showError() | message: String | void | public | Displays error message to user. |
| navigateToSignUp() | - | String | public | Returns URL path to registration page. |

---

### 4.2.2.2 RegistrationPage

#### Description
User registration page for creating new accounts with personal information and credentials.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| name | String | public | User's full name. |
| email | String | public | User's email address. |
| password | String | public | User's chosen password. |
| resetPassword | String | public | Password confirmation field. |
| errorMsg | String | public | Error message for validation failures. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| validateInput() | - | Boolean | public | Validates all registration form inputs including password match. |
| showErrorMessage() | message: String | void | public | Displays error message to user. |

---

### 4.2.2.3 PasswordResetPage

#### Description
Password reset page allowing users to recover their account by entering verification code and new password.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| newPassword | String | public | User's new password input. |
| verificationCode | String | public | Code sent to user's email for verification. |
| email | String | public | User's email address. |
| password | String | public | Current password field. |
| showResetForm | Boolean | public | Flag to display password reset form. |
| showPasswordCodeErrorMessage | String | public | Error message for invalid verification code. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| validateInput() | - | Boolean | public | Validates verification code and new password. |
| showResetFormMethod() | - | void | public | Displays the password reset form. |
| showPasswordCodeError() | message: String | void | public | Displays verification code error message. |

---

### 4.2.2.4 HomePage

#### Description
Main landing page displaying welcome message and system statistics. Entry point for the application.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| totalUsers | Number | public | Total number of registered users. |
| totalMovies | Number | public | Total number of movies in database. |
| isLoggedIn | Boolean | public | User authentication status. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showWelcomeMessage() | - | String | public | Returns personalized welcome message based on login status. |
| navigateToLoginPage() | - | String | public | Returns URL path to login page. |
| navigateToMovies() | - | String | public | Returns URL path to movie collection. |

---

### 4.2.2.5 DashboardPage

#### Description
User dashboard displaying personal movie collection, wishlist, and admin controls if applicable.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieCount | Number | public | Total number of movies in user's collection. |
| movieList | Array | public | List of movies available to user. |
| wishList | Array | public | User's wishlist movie IDs. |
| isAdmin | Boolean | public | Flag indicating administrator privileges. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| toggleWishlist() | movieId: String | void | public | Adds or removes movie from wishlist. |
| loadDashboard() | - | void | public | Loads dashboard data and statistics. |
| navigateToMovieManagement() | - | String | public | Returns URL path to admin movie management. |

---

### 4.2.2.6 MovieCollectionPage

#### Description
Displays complete movie collection with search, filter, and sort capabilities.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| searchQuery | String | public | Current search keyword. |
| selectedGenre | String | public | Selected genre filter. |
| sortByYear | Boolean | public | Flag for sorting by release year. |
| movieList | Array | public | Complete list of movies. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| displayMovies() | - | Array | public | Returns current movie list. |
| selectByGenre() | genre: String | void | public | Filters movies by selected genre. |
| displaySortedList() | - | Array | public | Returns movies sorted by year if enabled. |
| sortByRating() | - | Array | public | Returns movies sorted by rating score. |

---

### 4.2.2.7 RecommendationPage

#### Description
Displays personalized movie recommendations based on user preferences and trending movies.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| recommendedMovies | Array | public | List of recommended movies for user. |
| trendingMovies | Array | public | List of currently trending movies. |
| filteredMoviesByRecommendation | Array | public | Filtered recommendation results. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showRandomMovies() | count: Number (default=6) | Array | public | Returns random subset of recommended movies. |
| fetchUserRecommendations() | userId: String | void | public | Fetches personalized recommendations for user. |
| sortYourRecommendations() | - | Array | public | Returns recommendations sorted by score. |

---

### 4.2.2.8 WatchListPage

#### Description
User's personal watchlist page showing movies they want to watch later.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| addedAt | Date | public | Timestamp when item was added to watchlist. |
| deleteByWishlist | String | public | Movie ID to be deleted from wishlist. |
| movieDetail | Object | public | Selected movie details. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addMovie() | movie: Object | void | public | Adds movie to user's watchlist. |
| removeMovieFromWatchlist() | movieId: String | void | public | Removes movie from watchlist. |
| navigateToMovieDetail() | movieId: String | String | public | Returns URL path to movie detail page. |

---

### 4.2.2.9 MovieDetailPage

#### Description
Detailed movie information page displaying video player, ratings, reviews, and comments.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieData | Object | public | Complete movie information. |
| reviews | Array | public | List of user reviews for the movie. |
| rating | Number | public | User's personal rating for this movie. |
| comments | Array | public | List of comments on the movie. |
| videoDuration | Number | public | Movie duration in minutes. |
| ratingAvg | Number | public | Average rating score from all users. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| displayInfo() | - | Object | public | Returns complete movie information. |
| loadReview() | - | Array | public | Returns all reviews for the movie. |
| playMovie() | - | void | public | Initiates movie playback. |
| displayEditButton() | isOwner: Boolean | Boolean | public | Shows edit button if user is owner/admin. |
| deleteMovie() | movieId: String | void | public | Deletes movie from system (admin only). |

---

### 4.2.2.10 BlogDetailPage

#### Description
Blog post detail page showing full content and allowing comments.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| blogId | String | public | Unique blog post identifier. |
| title | String | public | Blog post title. |
| content | String | public | Full blog post content. |
| author | String | public | Blog post author name. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| displayInfo() | - | Object | public | Returns blog post information. |
| publishInfo() | - | void | public | Publishes the blog post. |
| addComments() | comment: String | void | public | Adds comment to blog post. |
| deleteMovie() | - | void | public | Deletes blog post (note: method name from diagram). |

---

### 4.2.2.11 RatingPage

#### Description
Movie rating page where users can submit ratings and reviews.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| ratingCount | Number | public | Total number of ratings for the movie. |
| reviewText | String | public | User's written review. |
| ratingScore | Number | public | User's rating score (1-5). |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| selectRatingYourValue() | score: Number | void | public | Sets the rating score. |
| submitRatingYourValue() | - | void | public | Submits rating and review. |
| fetchAllRatings() | - | Number | public | Returns total rating count. |

---

### 4.2.2.12 PurchasePage

#### Description
Movie purchase page for buying access to premium content with payment method selection.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| price | Number | public | Movie purchase price. |
| movieDetail | Object | public | Movie being purchased. |
| selectedPaymentMethod | String | public | Chosen payment method (credit_card/paypal). |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| selectPaymentMethod() | method: String | void | public | Sets the payment method. |
| confirmPurchase() | - | void | public | Processes the purchase transaction. |
| navigateToBackMovieDetail() | - | String | public | Returns URL to go back to movie detail page. |

---

### 4.2.2.13 ManageMoviePage

#### Description
Administrator page for adding, editing, and managing movies in the database.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieName | String | public | Movie title/name. |
| movieImage | String | public | URL to movie thumbnail image. |
| language | String | public | Movie language. |
| releasedAt | Date | public | Movie release date. |
| videoURL | String | public | URL to movie video stream. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addNewMovieImage() | imageUrl: String | void | public | Sets or updates movie thumbnail. |
| navigateToMovieEdit() | movieId: String | String | public | Returns URL path to movie edit page. |
| uploadMovie() | - | void | public | Uploads new movie to database. |
| deleteMovie() | movieId: String | void | public | Removes movie from database. |

---

### 4.2.2.14 ManageUserPage

#### Description
Administrator page for managing user accounts, roles, and permissions.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| username | String | public | User's username. |
| email | String | public | User's email address. |
| roleUser | String | public | User role: 'member' or 'administrator'. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| editUserInfo() | userId: String, data: Object | void | public | Updates user account information. |
| deleteUser() | userId: String | void | public | Removes user account from system. |

---

### 4.2.2.15 NoResultsDisplay

#### Description
Component for displaying "no results found" message when searches return empty.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| searchKeyword | String | public | The search term that returned no results. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showNoResultsMessage() | - | String | public | Returns formatted no results message with search keyword. |

---

### 4.2.2.16 ErrorMessageDisplay

#### Description
Component for displaying error and success messages throughout the application.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| errorMsg | String | public | Error message text. |
| successMsg | String | public | Success message text. |
| showTextMessage | String | public | Generic text message to display. |
| showErrorMessage | String | public | Specific error message text. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showMessage() | - | String | public | Returns appropriate message (error or success) to display. |

---

## Summary - View Package

The View package contains 16 page/component classes implementing the presentation layer:
- **Authentication Pages**: LoginPage, RegistrationPage, PasswordResetPage
- **Main Pages**: HomePage, DashboardPage, MovieCollectionPage, RecommendationPage
- **Detail Pages**: WatchListPage, MovieDetailPage, BlogDetailPage, RatingPage, PurchasePage
- **Admin Pages**: ManageMoviePage, ManageUserPage
- **Display Components**: NoResultsDisplay, ErrorMessageDisplay

All view classes follow the MVC pattern, handling user interface logic and user interactions while delegating business logic to controllers. They are implemented as helper classes that work alongside EJS templates to provide a class-based structure for the view layer.

---

## 4.2.3 Controller Package

### 4.2.3.1 LogicController

#### Description
A base controller class providing common logic and functionality for all controllers in the system. This serves as a parent class for specialized controllers.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| (No specific attributes) | - | - | Base logic controller without state. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| (Base controller methods) | - | - | protected | Provides common controller functionality. |

---

### 4.2.3.2 MovieController

#### Description
Handles all movie-related operations including listing, viewing details, adding, editing, and deleting movies.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieRepo | Movie | private | Reference to Movie model repository. |
| ratingRepo | Rating | private | Reference to Rating model repository. |
| fileStorageService | Object | private | Service for handling file uploads. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| listMovies() | req: Request, res: Response | Promise<void> | public | Retrieves and displays all movies with ratings. |
| getMovieDetails() | req: Request, res: Response | Promise<void> | public | Fetches detailed information for a specific movie. |
| handleMovieAddEdit() | req: Request, res: Response, isEdit: Boolean | Promise<void> | public | Processes movie creation or update operations. |
| deleteMovie() | req: Request, res: Response | Promise<void> | public | Removes a movie and all related data. |

---

### 4.2.3.3 MovieSearchController

#### Description
Manages movie search and filtering functionality, providing various search criteria and sorting options.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieRepo | Movie | private | Reference to Movie model repository. |
| ratingRepo | Rating | private | Reference to Rating model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| searchMoviesByQuery() | keyword: String | Promise<Array> | public | Searches movies by name using keyword matching. |
| filterMoviesByParams() | params: Object | Promise<Array> | public | Filters movies by year, language, or other parameters. |
| sortYourMoviesByRange() | minRating: Number, maxRating: Number | Promise<Array> | public | Retrieves movies within a specific rating range. |
| sortYourMovies() | movies: Array, sortBy: String, order: String | Array | public | Sorts movies by name, rating, or year. |

---

### 4.2.3.4 RecController

#### Description
Implements recommendation system logic using content-based filtering to suggest movies based on user preferences.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| movieRepo | Movie | private | Reference to Movie model repository. |
| ratingRepo | Rating | private | Reference to Rating model repository. |
| wishlistRepo | Wishlist | private | Reference to Wishlist model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| getRecommendations() | userId: String, limit: Number | Promise<Array> | public | Generates personalized movie recommendations for user. |
| analyzeServices() | userId: String | Promise<Object> | public | Analyzes recommendation quality and service metrics. |

---

### 4.2.3.5 UserController

#### Description
Manages user-related operations including listing users, updating user information, and deleting user accounts.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userRepo | User | private | Reference to User model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| listUsers() | req: Request, res: Response | Promise<void> | public | Retrieves and displays all users with statistics. |
| updateUser() | req: Request, res: Response | Promise<void> | public | Updates user information (name, email, username). |
| deleteUser() | req: Request, res: Response | Promise<void> | public | Removes user and all related data from system. |

---

### 4.2.3.6 PurchaseController

#### Description
Handles movie purchase operations including displaying purchase page, processing payments using strategy pattern, and managing purchase records.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| purchaseRepo | Purchase | private | Reference to Purchase model repository. |
| paymentStrategy | IPaymentStrategy | private | Current payment strategy (Credit Card or PayPal). |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showPage() | req: Request, res: Response | Promise<void> | public | Displays purchase page for a specific movie. |
| processPurchaseDetails() | req: Request, res: Response, paymentDetails: Object | Promise<void> | public | Processes purchase with selected payment method. |
| validatePaymentDetails() | paymentMethod: String | Promise<Object> | public | Validates payment method and transaction details. |
| getInvoicePurchases() | req: Request, res: Response | Promise<void> | public | Retrieves user's purchase history. |
| cancelPurchase() | req: Request, res: Response | Promise<void> | public | Cancels/refunds a movie purchase. |

---

### 4.2.3.7 ResetPasswordController

#### Description
Manages password reset functionality including token generation, email sending, and password validation.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userRepo | User | private | Reference to User model repository. |
| tokenGenerator | crypto | private | Token generation service. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| showReset() | req: Request, res: Response | void | public | Displays password reset page. |
| tokenGenerated() | - | String | public | Generates a random 6-digit reset token. |
| sendResetCodeEmail() | email: String, code: String | Boolean | public | Sends reset code to user's email address. |
| validatePasswordviewPass() | password: String, confirmPassword: String | Object | public | Validates password requirements and match. |

---

### 4.2.3.8 CommentController

#### Description
Manages comment operations on blog posts including adding, editing, and viewing comments.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| commentRepo | Comment | private | Reference to Comment model repository. |
| blogRepo | Blog | private | Reference to Blog model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| currentDisplay() | blogId: String | Promise<Array> | public | Retrieves all comments for a specific blog post. |
| addCommentToBlog() | req: Request, res: Response | Promise<void> | public | Adds a new comment to a blog post. |
| editCommentInBlog() | req: Request, res: Response | Promise<void> | public | Updates an existing comment. |
| getYourCommentsByUser() | req: Request, res: Response | Promise<void> | public | Retrieves all comments made by current user. |

---

### 4.2.3.9 WishlistController

#### Description
Manages user wishlist operations including adding movies to wishlist, checking wishlist status, and removing items.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| wishlistRepo | Wishlist | private | Reference to Wishlist model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| addToWishlistMovie() | req: Request, res: Response | Promise<void> | public | Adds a movie to user's wishlist. |
| checkWishlistMovie() | userId: String, movieId: String | Promise<Boolean> | public | Checks if movie is in user's wishlist. |
| deleteWishlistByUser() | req: Request, res: Response | Promise<void> | public | Removes a movie from user's wishlist. |

---

### 4.2.3.10 RatingController

#### Description
Handles movie rating operations including viewing ratings, adding ratings, and managing user's rating history.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| ratingRepo | Rating | private | Reference to Rating model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| ratingPage() | req: Request, res: Response | Promise<void> | public | Displays rating page for a specific movie. |
| getAllRatingsByUser() | userId: String | Promise<Array> | public | Retrieves all ratings submitted by a user. |
| addRating() | req: Request, res: Response, ratingData: Object | Promise<void> | public | Submits a new rating for a movie. |

---

### 4.2.3.11 AdminController

#### Description
Provides administrative functionality for viewing dashboard statistics and managing system-wide operations.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userRepo | User | private | Reference to User model repository. |
| movieRepo | Movie | private | Reference to Movie model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| analytics() | - | Promise<Object> | public | Calculates and returns system statistics. |
| viewDashboard() | req: Request, res: Response | Promise<void> | public | Displays admin dashboard with analytics. |

---

### 4.2.3.12 BlogController

#### Description
Manages blog post operations including creating, viewing, and fetching blog posts related to movies.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| blogRepo | Blog | private | Reference to Blog model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| createBlog() | req: Request, res: Response | Promise<void> | public | Creates a new blog post for a movie. |
| getAllBlogsByUser() | req: Request, res: Response | Promise<void> | public | Retrieves all blog posts created by user. |
| getBlogById() | req: Request, res: Response | Promise<void> | public | Fetches a specific blog post with comments. |
| fetchBlog() | blogId: String | Promise<Blog> | public | Retrieves blog details by ID. |

---

### 4.2.3.13 ProfileController

#### Description
Handles user profile operations including viewing and updating profile information.

#### Attributes

| Attribute | Type | Visibility | Description |
|-----------|------|------------|-------------|
| userRepo | User | private | Reference to User model repository. |

#### Methods

| Method | Parameters | Return | Visibility | Description |
|--------|-----------|--------|------------|-------------|
| viewProfile() | req: Request, res: Response, username: String | Promise<void> | public | Displays user profile page. |
| sendProfileUsername() | username: String | Promise<User> | public | Retrieves user data by username. |

---

## Summary - Controller Package

The Controller package contains 13 controller classes implementing the business logic layer:
- **LogicController**: Base controller providing common functionality
- **Movie Management**: MovieController, MovieSearchController
- **User Management**: UserController, ProfileController, AdminController
- **Authentication**: ResetPasswordController (LoginController is merged with auth.js)
- **Content Management**: BlogController, CommentController, RatingController
- **E-commerce**: PurchaseController
- **Features**: WishlistController, RecController (Recommendation)

All controller classes follow object-oriented design with clear separation of concerns. They use dependency injection for repositories, implement specific business logic methods, and coordinate between models and views to fulfill user requests.

---