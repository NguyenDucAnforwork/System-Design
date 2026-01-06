const { Comment } = require('../models/comment')
const { Blog } = require('../models/blog')

// CommentController class
class CommentController {
    constructor() {
        this.commentRepo = Comment; // CommentRepository
        this.blogRepo = Blog; // BlogRepository
    }

    // currentDisplay() - Display current comments
    async currentDisplay(blogId) {
        return await this.commentRepo.find({ blog: blogId }).populate('user');
    }

    // addCommentToBlog() - Add comment to blog
    async addCommentToBlog(req, res) {
        try {
            let newComment = new this.commentRepo();
            newComment.user = req.user;
            newComment.comment = req.body.comment;
            const blog = await this.blogRepo.findById(req.body.id);
            newComment.blog = blog._id;
            await newComment.save();
            res.redirect('/mdb/movies');
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error adding comment');
            res.redirect('back');
        }
    }

    // editCommentInBlog() - Edit comment in blog
    async editCommentInBlog(req, res) {
        try {
            const comment = await this.commentRepo.findById(req.body.id);
            comment.comment = req.body.comment;
            await comment.save();
            res.redirect('/mdb/');
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error editing comment');
            res.redirect('back');
        }
    }

    // getYourCommentsByUser() - Get comments by user
    async getYourCommentsByUser(req, res) {
        try {
            const comments = await this.commentRepo.find({ user: req.user });
            res.render('mdb/comment/comments', { comments });
        } catch (error) {
            console.error(error);
            req.flash('error', 'Error loading comments');
            res.redirect('back');
        }
    }
}

const commentController = new CommentController();

const addComment = (req, res) => {
    commentController.addCommentToBlog(req, res);
}

const editComment = (req, res) => {
    commentController.editCommentInBlog(req, res);
}

const deleteComment = (req, res) => {
   Comment.findByIdAndDelete(req.body.id).then(() => {
       res.redirect('/mdb/')
   })
}

const getYourComments = (req, res) => {
    commentController.getYourCommentsByUser(req, res);
}


module.exports = { 
    addComment, 
    editComment, 
    deleteComment, 
    getYourComments,
    CommentController,
    commentController
}