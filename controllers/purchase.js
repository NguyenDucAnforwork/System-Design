const { Purchase } = require('../models/purchase');
const { Movie } = require('../models/movie');
const CreditCardStrategy = require('../models/strategies/CreditCardStrategy');
const PayPalStrategy = require('../models/strategies/PayPalStrategy');

// PurchaseController class
class PurchaseController {
    constructor() {
        this.purchaseRepo = Purchase; // PurchaseRepository
        this.paymentStrategy = null; // Payment strategy
    }

    // showPage() - Show purchase page
    async showPage(req, res) {
        try {
            const movieId = req.params.movieId;
            const movie = await Movie.findById(movieId);
            
            if (!movie) {
                req.flash('error_msg', 'Movie not found');
                return res.redirect('/mdb/home');
            }

            const existingPurchase = await this.purchaseRepo.findOne({
                user: req.user._id,
                movie: movieId
            });

            if (existingPurchase) {
                req.flash('info_msg', 'You have already purchased this movie.');
                return res.redirect(`/mdb/movies/${movieId}`);
            }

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
    }

    // processPurchaseDetails() - Process purchase with payment strategy
    async processPurchaseDetails(req, res, paymentDetails) {
        try {
            const movieId = req.params.movieId;
            const { paymentMethod } = paymentDetails;
            
            const movie = await Movie.findById(movieId);
            if (!movie) {
                return res.status(404).send('Movie not found');
            }

            const existingPurchase = await this.purchaseRepo.findOne({
                user: req.user._id,
                movie: movieId
            });

            if (existingPurchase) {
                req.flash('info_msg', 'You already own this movie.');
                return res.redirect(`/mdb/movies/${movieId}`);
            }

            const validation = await this.validatePaymentDetails(paymentMethod);

            if (!validation.isValid) {
                req.flash('error_msg', validation.message);
                return res.redirect(`/mdb/purchase/${movieId}`);
            }

            // Use Payment Strategy Pattern
            const price = movie.price || 9.99;
            if (paymentMethod === 'credit_card') {
                this.paymentStrategy = new CreditCardStrategy();
            } else if (paymentMethod === 'paypal') {
                this.paymentStrategy = new PayPalStrategy();
            } else {
                this.paymentStrategy = new CreditCardStrategy();
            }

            const paymentResult = this.paymentStrategy.pay(price);
            console.log('Payment processed:', paymentResult);

            const newPurchase = new this.purchaseRepo({
                user: req.user._id,
                movie: movieId,
                price: price,
                paymentMethod: paymentMethod || 'credit_card',
                status: 'completed'
            });

            await newPurchase.save();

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
    }

    // validatePaymentDetails() - Validate payment
    async validatePaymentDetails(paymentMethod) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const validMethods = ['credit_card', 'paypal', 'wallet'];
                
                if (!paymentMethod) {
                    return resolve({ isValid: false, message: 'Please select a payment method.' });
                }

                if (!validMethods.includes(paymentMethod)) {
                    return resolve({ isValid: false, message: 'Invalid payment method selected.' });
                }

                const isSuccess = true;
                if (isSuccess) {
                    resolve({ isValid: true });
                } else {
                    resolve({ isValid: false, message: 'Payment processor rejected the transaction.' });
                }
            }, 1000);
        });
    }

    // getInvoicePurchases() - Get user purchases
    async getInvoicePurchases(req, res) {
        try {
            const purchases = await this.purchaseRepo.find({ user: req.user._id })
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
    }

    // cancelPurchase() - Cancel/refund a purchase (for demo purposes)
    async cancelPurchase(req, res) {
        try {
            const movieId = req.params.movieId;
            const userId = req.user._id;

            const purchase = await this.purchaseRepo.findOne({
                user: userId,
                movie: movieId
            });

            if (!purchase) {
                req.flash('error_msg', 'Purchase not found');
                return res.redirect(`/mdb/movies/${movieId}`);
            }

            // Delete the purchase record
            await purchase.deleteOne();

            req.flash('success_msg', 'Purchase cancelled successfully. Refund will be processed.');
            res.redirect(`/mdb/movies/${movieId}`);
        } catch (err) {
            console.error('Error cancelling purchase:', err);
            req.flash('error_msg', 'Error cancelling purchase');
            res.redirect(`/mdb/movies/${req.params.movieId}`);
        }
    }
}

const purchaseController = new PurchaseController();

exports.getPurchasePage = async (req, res) => {
    await purchaseController.showPage(req, res);
};

exports.processPurchase = async (req, res) => {
    await purchaseController.processPurchaseDetails(req, res, req.body);
};

exports.cancelPurchase = async (req, res) => {
    await purchaseController.cancelPurchase(req, res);
};

exports.getMyPurchases = async (req, res) => {
    await purchaseController.getInvoicePurchases(req, res);
};

exports.PurchaseController = PurchaseController;
exports.purchaseController = purchaseController;
