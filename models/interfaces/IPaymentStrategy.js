// Interface for Payment Strategy Pattern
class IPaymentStrategy {
    pay(amount) {
        throw new Error('Method pay() must be implemented');
    }
}

module.exports = IPaymentStrategy;
