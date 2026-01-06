const IPaymentStrategy = require('../interfaces/IPaymentStrategy');

class CreditCardStrategy extends IPaymentStrategy {
    pay(amount) {
        console.log(`Paid ${amount} via Credit Card`);
        // Logic xử lý thẻ tín dụng
        return { success: true, method: 'credit_card', amount };
    }
}

module.exports = CreditCardStrategy;