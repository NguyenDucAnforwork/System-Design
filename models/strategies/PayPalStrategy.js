const IPaymentStrategy = require('../interfaces/IPaymentStrategy');

class PayPalStrategy extends IPaymentStrategy {
    pay(amount) {
        console.log(`Paid ${amount} via PayPal`);
        // Logic xử lý PayPal
        return { success: true, method: 'paypal', amount };
    }
}

module.exports = PayPalStrategy;