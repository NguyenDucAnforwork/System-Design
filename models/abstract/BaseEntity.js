// Abstract base entity class
class BaseEntity {
    constructor() {
        if (new.target === BaseEntity) {
            throw new TypeError("Cannot construct BaseEntity instances directly");
        }
    }

    // Common methods that all entities might need
    validate() {
        throw new Error('Method validate() must be implemented');
    }
}

module.exports = BaseEntity;
