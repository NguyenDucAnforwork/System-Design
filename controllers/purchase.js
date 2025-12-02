const { Purchase } = require('../models/purchase');
const { Movie } = require('../models/movie');

exports.getPurchasePage = async (req, res) => {
    try {
        const movieId = req.params.movieId;
        const movie = await Movie.findById(movieId);
        
        if (!movie) {
            req.flash('error_msg', 'Movie not found');
            return res.redirect('/mdb/home');
        }

        // Check if already purchased
        const existingPurchase = await Purchase.findOne({
            user: req.user._id,
            movie: movieId
        });

        if (existingPurchase) {
            req.flash('info_msg', 'You have already purchased this movie.');
            return res.redirect(`/mdb/movies/${movieId}`);
        }

        // Mock price if not in model (assuming standard price or random for demo)
        const price = movie.price || 9.99; 

        res.render('mdb/purchase/purchase', {
            title: `Purchase ${movie.title}`,
            movie: movie,
            price: price,
            user: req.user
        });
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'An error occurred loading the purchase page');
        res.redirect('/mdb/home');
    }
};

// Mock validation function following the sequence diagram logic
const validatePayment = (paymentDetails) => {
    return new Promise((resolve) => {
        // Simulate processing delay
        setTimeout(() => {
            const validMethods = ['credit_card', 'paypal', 'wallet'];
            
            if (!paymentDetails.method) {
                return resolve({ isValid: false, message: 'Please select a payment method.' });
            }

            if (!validMethods.includes(paymentDetails.method)) {
                return resolve({ isValid: false, message: 'Invalid payment method selected.' });
            }

            // Mock: Simulate a random failure for demonstration purposes (e.g., 10% chance of failure)
            // const isSuccess = Math.random() > 0.1;
            const isSuccess = true; // Keep it reliable for now

            if (isSuccess) {
                resolve({ isValid: true });
            } else {
                resolve({ isValid: false, message: 'Payment processor rejected the transaction.' });
            }
        }, 1000);
    });
};

exports.processPurchase = async (req, res) => {
    try {
        const movieId = req.params.movieId;
        const { paymentMethod } = req.body;
        
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).send('Movie not found');
        }

        // Check if already purchased (Double check as per sequence diagram flow)
        const existingPurchase = await Purchase.findOne({
            user: req.user._id,
            movie: movieId
        });

        if (existingPurchase) {
            req.flash('info_msg', 'You already own this movie.');
            return res.redirect(`/mdb/movies/${movieId}`);
        }

        // 5.1.1: validatePayment()
        const validation = await validatePayment({ method: paymentMethod });

        if (!validation.isValid) {
            // 8: showPurchaseError()
            req.flash('error_msg', validation.message);
            return res.redirect(`/mdb/purchase/${movieId}`);
        }

        // 6: create() - Payment successful, create purchase record
        const newPurchase = new Purchase({
            user: req.user._id,
            movie: movieId,
            price: movie.price || 9.99,
            paymentMethod: paymentMethod || 'credit_card',
            status: 'completed'
        });

        await newPurchase.save();

        // 7: display() - Show success page
        req.flash('success_msg', 'Purchase successful! You can now watch the movie.');
        res.render('mdb/purchase/payment-success', {
            title: 'Payment Successful',
            movie: movie,
            purchase: newPurchase
        });

    } catch (err) {
        console.error(err);
        if (err.code === 11000) {
            req.flash('info_msg', 'You already own this movie.');
            return res.redirect(`/mdb/movies/${movieId}`);
        }
        req.flash('error_msg', 'An error occurred processing your purchase');
        res.redirect(`/mdb/purchase/${movieId}`);
    }
};

exports.getMyPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.find({ user: req.user._id })
            .populate('movie')
            .sort({ purchaseDate: -1 });

        res.render('mdb/purchase/my-purchases', {
            title: 'My Purchases',
            purchases: purchases,
            user: req.user
        });
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Could not retrieve purchases');
        res.redirect('/mdb/home');
    }
};
