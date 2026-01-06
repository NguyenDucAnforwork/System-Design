const { Blog } = require('../models/blog')
const { Comment } = require('../models/comment')
const { Movie } = require('../models/movie')

// BlogController class
class BlogController {
    constructor() {
        this.blogRepo = Blog; // BlogRepository
    }

    // createBlog() - Create new blog
    async createBlog(req, res) {
        try {
            const newBlog = new this.blogRepo();
            newBlog.user = req.user;
            newBlog.title = req.body.title;
            newBlog.content = req.body.content;
            newBlog.author = req.user.name;
            
            const movie = await Movie.findOne({ name: req.body.name });
            newBlog.movie = movie;
            await newBlog.save();
            res.redirect(`/mdb/movies/${movie.name}`);
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error creating blog');
            res.redirect('back');
        }
    }

    // getAllBlogsByUser() - Get all blogs by user
    async getAllBlogsByUser(req, res) {
        try {
            const blogs = await this.blogRepo.find({ user: req.user }).populate('movie');
            res.render('mdb/blog/blogs', { blogs, user: req.user });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error loading blogs');
            res.redirect('back');
        }
    }

    // getBlogById() - Get blog by ID
    async getBlogById(req, res) {
        try {
            const blog = await this.blogRepo.findOne({ _id: req.body.id });
            const comments = await Comment.find({ blog: blog._id });
            res.render('mdb/blog/blog', { blog, authUser: req.user, comments });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error loading blog');
            res.redirect('back');
        }
    }

    // fetchBlog() - Fetch blog details
    async fetchBlog(blogId) {
        return await this.blogRepo.findById(blogId);
    }
}

const blogController = new BlogController();

const getBlog = (req, res) => {
    blogController.getBlogById(req, res);
}

const addBlog = (req, res) => {
    blogController.createBlog(req, res);
}

const editBlog = (req, res) => {
    Blog.findById(req.body.id).then(blog => {
        blog.title = req.body.title
        blog.content = req.body.content
        blog.save().then(() => {
            // Redirect back to the specific movie page
            res.redirect(`/mdb/movies/${blog.movie.name}`)
        })
    })
}

const deleteBlog = (req, res) => {
    Blog.findById(req.body.id).then(blog => {
        const movieName = blog.movie.name;
        Comment.deleteMany({ blog:blog._id }).then(() => {
            blog.remove().then(() => {
                // Redirect back to the specific movie page
                res.redirect(`/mdb/movies/${movieName}`)
            })
        })
    })
}

const getYourBlogs = (req, res) => {
    blogController.getAllBlogsByUser(req, res);
}

module.exports = { 
    getBlog, 
    addBlog, 
    editBlog, 
    deleteBlog, 
    getYourBlogs,
    BlogController,
    blogController
}