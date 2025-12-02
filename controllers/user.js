const { User } = require('../models/user')
const { Rating } = require('../models/rating')
const { Blog } = require('../models/blog')
const { Purchase } = require('../models/purchase')
const { Wishlist } = require('../models/wishlist')

// View all users (Admin)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        
        // Get additional stats for each user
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
    try {
        const { name, email, username } = req.body;
        
        const user = await User.findById(req.params.id);
        if (!user) {
            req.flash('error', 'User not found');
            return res.redirect('/admin/users');
        }

        // Check if username is being changed and if it already exists
        if (username !== user.username) {
            const existingUser = await User.findOne({ username });
            if (existingUser) {
                req.flash('error', 'Username already exists');
                return res.redirect(`/admin/users/edit/${req.params.id}`);
            }
        }

        user.name = name;
        user.email = email;
        user.username = username;

        await user.save();

        req.flash('success', 'User updated successfully');
        res.redirect('/admin/users');
    } catch (error) {
        console.error('Error updating user:', error);
        req.flash('error', 'Error updating user');
        res.redirect(`/admin/users/edit/${req.params.id}`);
    }
}

// Delete user
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            req.flash('error', 'User not found');
            return res.redirect('/admin/users');
        }

        // Delete all related data
        await Rating.deleteMany({ user: user._id });
        await Blog.deleteMany({ user: user._id });
        await Purchase.deleteMany({ user: user._id });
        await Wishlist.deleteMany({ user: user._id });
        
        await user.deleteOne();

        req.flash('success', 'User and all related data deleted successfully');
        res.redirect('/admin/users');
    } catch (error) {
        console.error('Error deleting user:', error);
        req.flash('error', 'Error deleting user');
        res.redirect('/admin/users');
    }
}

module.exports = { 
    getAllUsers, 
    getUserEdit,
    updateUser,
    deleteUser 
}
