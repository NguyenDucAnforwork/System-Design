const { User } = require('../models/user')

// ProfileController class
class ProfileController {
    constructor() {
        this.userRepo = User; // UserRepository
    }

    // viewProfile() - View user profile
    async viewProfile(req, res, username) {
        try {
            const user = await this.userRepo.findOne({ username: username });
            res.render('mdb/user/profile', { authUser: req.user, user });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error loading profile');
            res.redirect('back');
        }
    }

    // sendProfileUsername() - Send profile username data
    async sendProfileUsername(username) {
        return await this.userRepo.findOne({ username: username });
    }
}

const profileController = new ProfileController();

const viewProfile = (req, res) => {
    profileController.viewProfile(req, res, req.params.username);
}

const editProfile = (req, res) => {
    let user = req.user
    user.email = req.body.email
    user.name = req.body.name
    user.save().then(() => {
        res.redirect('/mdb/')
    })
}

const searchProfile = (req, res) => {
    User.findOne({ username: req.body.username }).then(user => {
        if(user) {
            res.redirect('/mdb/profile/' + user.username)
        } 
        else {
            res.redirect('/mdb/profile/' + req.user.username)
        }
    })
}


module.exports = { 
    editProfile, 
    viewProfile, 
    searchProfile,
    ProfileController,
    profileController
}