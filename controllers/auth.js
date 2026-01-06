const { User } = require('../models/user')
const passport = require('passport')
const bcrypt = require('bcrypt')
const crypto = require('crypto')

// For demo purposes - in production use email service like SendGrid, Nodemailer, etc.
const tempResetCodes = new Map(); // Store reset codes temporarily

// LoginController class
class LoginController {
    constructor() {
        this.userRepo = User; // UserRepository
        this.hashService = bcrypt; // Hash service
    }

    // getLogin() - Show login page
    getLogin(req, res) {
        res.render('auth/login', {
            pageTitle: 'Login',
            path: '/auth/login'
        });
    }

    // postLogin() - Handle login submission
    postLogin(req, res, next) {
        passport.authenticate('local', {
            successRedirect: '/mdb',
            failureRedirect: '/auth/login',
            failureFlash: true,
        })(req, res, next);
    }

    // validate() - Validate login credentials
    validate(username, password) {
        if (!username || !password) {
            return { isValid: false, message: 'Please fill in all fields' };
        }
        if (password.length < 6) {
            return { isValid: false, message: 'Password must be at least 6 characters' };
        }
        return { isValid: true };
    }
}

// ResetPasswordController class
class ResetPasswordController {
    constructor() {
        this.userRepo = User; // UserRepository
        this.tokenGenerator = crypto; // Token generator
    }

    // showReset() - Show reset password page
    showReset(req, res) {
        res.render('auth/reset-password', {
            pageTitle: 'Reset Password',
            path: '/auth/reset-password',
            step: 'request'
        });
    }

    // tokenGenerated() - Generate reset token
    tokenGenerated() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // sendResetCodeEmail() - Send reset code via email
    sendResetCodeEmail(email, code) {
        // In production, use email service like SendGrid, Nodemailer, etc.
        console.log(`Reset code sent to ${email}: ${code}`);
        return true;
    }

    // validatePasswordviewPass() - Validate password
    validatePasswordviewPass(password, confirmPassword) {
        if (!password || !confirmPassword) {
            return { isValid: false, message: 'Please fill in all password fields' };
        }
        if (password !== confirmPassword) {
            return { isValid: false, message: 'Passwords do not match' };
        }
        if (password.length < 6) {
            return { isValid: false, message: 'Password must be at least 6 characters' };
        }
        return { isValid: true };
    }
}

// Initialize controllers
const loginController = new LoginController();
const resetPasswordController = new ResetPasswordController();

const handleSignup = (req, res) => {
    const { name, email, username, password, password2 } = req.body;
    let errors = [];
    // console.log(' Name ' + name + ' email :' + email + 'username: ' + username + ' pass:' + password);
    if (!name || !email || !username || !password || !password2) {
        errors.push({ msg: "Please fill in all fields" })
    }
    //check if match
    if (password !== password2) {
        errors.push({ msg: "passwords dont match" });
    }

    //check if password is more than 6 characters
    if (password.length < 6) {
        errors.push({ msg: 'password atleast 6 characters' })
    }
    if (errors.length > 0) {
        res.render('signup', {
            errors: errors,
            name: name,
            email: email,
            password: password,
            password2: password2
        })
    } else {
        //validation passed
        User.findOne({ username: username }).exec((err, user) => {
            // console.log(user);
            if (user) {
                errors.push({ msg: 'username already registered' });
                res.render('auth/signup', {
                    errors: errors,
                    name: name,
                    email: email,
                    password: password,
                    password2: password2
                })

            } else {
                const newUser = new User({ name, email, password, username });
                //hash password
                bcrypt.genSalt(10, (err, salt) =>
                    bcrypt.hash(newUser.password, salt,
                        (err, hash) => {
                            if (err) throw err;
                            //save pass to hash
                            newUser.password = hash;
                            //save user
                            newUser.save()
                                .then((value) => {
                                    // console.log(value)
                                    req.flash('success_msg', 'You have now registered!')
                                    res.redirect('/auth/login');
                                })
                                .catch(value => console.log(value));

                        })
                );
            }
        })
    }
}

/*
function handleLogin(req, res, next) {
  passport.authenticate('local', options)(req, res, next)
}
*/
const handleLogin = (req, res, next) => {
    // Use LoginController
    loginController.postLogin(req, res, next);
}


const handleLogout = (req, res) => {
    req.logout();
    req.flash('success_msg', 'Now logged out');
    res.redirect('/auth/login');
}

// Reset Password Functions
const handleForgotPassword = async (req, res) => {
    try {
        const { username } = req.body;
        
        if (!username) {
            req.flash('error', 'Please provide your username');
            return res.redirect('/auth/login');
        }

        // Find user by username
        const user = await User.findOne({ username: username });
        
        if (!user) {
            req.flash('error', 'No account found with that username');
            return res.redirect('/auth/login');
        }

        // Use ResetPasswordController to generate token
        const resetCode = resetPasswordController.tokenGenerated();
        
        // Store reset code temporarily (expires in 15 minutes)
        tempResetCodes.set(username, {
            code: resetCode,
            expires: Date.now() + 15 * 60 * 1000, // 15 minutes
            userId: user._id
        });

        // Send reset code email
        resetPasswordController.sendResetCodeEmail(user.email, resetCode);
        
        req.flash('success_msg', `Reset code sent! For demo: ${resetCode}`);
        res.render('auth/reset-password', { username: username, step: 'verify' });
        
    } catch (error) {
        console.error('Forgot password error:', error);
        req.flash('error', 'An error occurred. Please try again.');
        res.redirect('/auth/login');
    }
}

const handleVerifyResetCode = async (req, res) => {
    try {
        const { username, resetCode, newPassword, confirmPassword } = req.body;
        
        if (!username || !resetCode) {
            req.flash('error', 'Username and reset code are required');
            return res.render('auth/reset-password', { username: username, step: 'verify' });
        }

        // Check if reset code exists and is valid
        const storedData = tempResetCodes.get(username);
        
        if (!storedData) {
            req.flash('error', 'Reset code has expired or is invalid');
            return res.redirect('/auth/login');
        }

        if (storedData.expires < Date.now()) {
            tempResetCodes.delete(username);
            req.flash('error', 'Reset code has expired');
            return res.redirect('/auth/login');
        }

        if (storedData.code !== resetCode) {
            req.flash('error', 'Invalid reset code');
            return res.render('auth/reset-password', { username: username, step: 'verify' });
        }

        // If only verifying code, show password reset form
        if (!newPassword) {
            req.flash('success_msg', 'Code verified! Now set your new password.');
            return res.render('auth/reset-password', { 
                username: username, 
                resetCode: resetCode,
                step: 'reset' 
            });
        }

        // Validate new password
        const validation = resetPasswordController.validatePasswordviewPass(newPassword, confirmPassword);
        if (!validation.isValid) {
            req.flash('error', validation.message);
            return res.render('auth/reset-password', { 
                username: username, 
                resetCode: resetCode,
                step: 'reset' 
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update user password using the stored userId
        const updateResult = await User.findByIdAndUpdate(storedData.userId, { 
            password: hashedPassword 
        });

        if (!updateResult) {
            req.flash('error', 'Failed to update password. Please try again.');
            return res.render('auth/reset-password', { 
                username: username, 
                resetCode: resetCode,
                step: 'reset' 
            });
        }

        // Clean up reset code
        tempResetCodes.delete(username);

        console.log(`Password reset successful for user: ${username} (ID: ${storedData.userId})`);
        
        req.flash('success_msg', 'Password reset successfully! Please login with your new password.');
        res.redirect('/auth/login');
        
    } catch (error) {
        console.error('Reset password error:', error);
        req.flash('error', 'An error occurred. Please try again.');
        res.redirect('/auth/login');
    }
}


module.exports = {
    handleLogout, 
    handleLogin, 
    handleSignup, 
    handleForgotPassword, 
    handleVerifyResetCode,
    LoginController,
    ResetPasswordController,
    loginController,
    resetPasswordController
}