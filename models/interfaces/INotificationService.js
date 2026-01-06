// Interface for Notification Service
class INotificationService {
    sendNotification(user, message) {
        throw new Error('Method sendNotification() must be implemented');
    }
}

module.exports = INotificationService;
