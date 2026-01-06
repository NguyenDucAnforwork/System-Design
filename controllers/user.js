const { User } = require('../models/user')
const { Rating } = require('../models/rating')
const { Blog } = require('../models/blog')
const { Purchase } = require('../models/purchase')
const { Wishlist } = require('../models/wishlist')

// UserController class
class UserController {
    constructor() {
        this.userRepo = User; // UserRepository
    }

    // listUsers() - List all users
    async listUsers(req, res) {
        try {
            const users = await this.userRepo.find({}).select('-password');
            
            const usersWithStats = await Promise.all(users.map(async (user) => {
                const ratingsCount = await Rating.countDocuments({ user: user._id });
                const commentsCount = await Blog.countDocuments({ user: user._id });
                const purchasesCount = await Purchase.countDocuments({ user: user._id });
                
                return {
                    ...user.toObject(),
                    stats: {
                        ratings: ratingsCount,
                        comments: commentsCount,
                        purchases: purchasesCount
                    }
                };
            }));

            res.render('mdb/admin/manageUsers', { users: usersWithStats });
        } catch (error) {
            console.error('Error fetching users:', error);
            req.flash('error', 'Error loading users');
            res.redirect('/admin');
        }
    }

    // updateUser() - Update user data
    async updateUser(req, res) {
        try {
            const userId = req.params.id;
            const { name, email, username } = req.body;
            
            // Debug logging
            console.log('=== UPDATE USER DEBUG ===');
            console.log('User ID:', userId);
            console.log('Request Body:', req.body);
            console.log('Name:', name);
            console.log('Email:', email);
            console.log('Username:', username);
            
            const user = await this.userRepo.findById(userId);
            if (!user) {
                req.flash('error', 'User not found');
                return res.redirect('/admin/users');
            }
            
            console.log('Current user data:', { 
                name: user.name, 
                email: user.email, 
                username: user.username 
            });

            // Check if username is changed and already exists (exclude current user)
            if (username && username !== user.username) {
                const existingUser = await this.userRepo.findOne({ 
                    username: username,
                    _id: { $ne: userId }  // Exclude current user from check
                });
                if (existingUser) {
                    console.log('Username already taken by another user');
                    req.flash('error', 'Username already exists');
                    return res.redirect(`/admin/users/edit/${userId}`);
                }
            }

            // Update user fields
            if (name) user.name = name;
            if (email) user.email = email;
            if (username) user.username = username;
            
            console.log('Updated user data:', { 
                name: user.name, 
                email: user.email, 
                username: user.username 
            });
            
            await user.save();
            console.log('User saved successfully');
            console.log('=== END UPDATE USER DEBUG ===');

            req.flash('success_msg', 'User updated successfully');
            res.redirect('/admin/users');
        } catch (error) {
            console.error('Error updating user:', error);
            req.flash('error', 'Error updating user');
            res.redirect(`/admin/users/edit/${req.params.id}`);
        }
    }

    // deleteUser() - Delete user
    async deleteUser(req, res) {
        try {
            const userId = req.params.id;
            const user = await this.userRepo.findById(userId);
            if (!user) {
                req.flash('error', 'User not found');
                return res.redirect('/admin/users');
            }

            // Delete all related data
            await Rating.deleteMany({ user: userId });
            await Blog.deleteMany({ user: userId });
            await Purchase.deleteMany({ user: userId });
            await Wishlist.deleteMany({ user: userId });
            
            await user.deleteOne();

            req.flash('success_msg', 'User and all related data deleted successfully');
            res.redirect('/admin/users');
        } catch (error) {
            console.error('Error deleting user:', error);
            req.flash('error', 'Error deleting user');
            res.redirect('/admin/users');
        }
    }
}

const userController = new UserController();

// View all users (Admin)
const getAllUsers = async (req, res) => {
    await userController.listUsers(req, res);
}

// Get single user for editing
const getUserEdit = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            req.flash('error', 'User not found');
            return res.redirect('/admin/users');
        }
        
        // Get user statistics
        const ratingsCount = await Rating.countDocuments({ user: user._id });
        const commentsCount = await Blog.countDocuments({ user: user._id });
        const purchasesCount = await Purchase.countDocuments({ user: user._id });
        
        const userWithStats = {
            ...user.toObject(),
            stats: {
                ratings: ratingsCount,
                comments: commentsCount,
                purchases: purchasesCount
            }
        };
        
        res.render('mdb/admin/editUser', { user: userWithStats });
    } catch (error) {
        console.error('Error fetching user:', error);
        req.flash('error', 'Error loading user');
        res.redirect('/admin/users');
    }
}

// Update user information
const updateUser = async (req, res) => {
    await userController.updateUser(req, res);
}

// Delete user
const deleteUser = async (req, res) => {
    await userController.deleteUser(req, res);
}

module.exports = { 
    getAllUsers, 
    getUserEdit,
    updateUser,
    deleteUser,
    UserController,
    userController
}
