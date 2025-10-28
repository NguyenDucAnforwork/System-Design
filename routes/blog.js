const express = require('express')
const router = express.Router()
const { ensureAuthenticated } = require("../conf/auth.js")

const { Blog } = require('../models/blog');
const { Comment } = require('../models/comment');

const { editBlog, deleteBlog, getYourBlogs } = require('../controllers/blog')

router.post('/edit', ensureAuthenticated, editBlog)
router.post('/delete', ensureAuthenticated, deleteBlog)

router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    // Tìm 1 blog bất kỳ (ở đây lấy mới nhất để demo)
    const blog = await Blog.findOne().sort({ createdAt: -1 });

    // Nếu chưa có blog nào → render trang trống
    if (!blog) {
      return res.render('mdb/blog/blog', {
        user: req.user,
        authUser: req.user,
        blog: {
          title: 'No blog posts yet',
          content: 'There are no blogs in the database.',
          user: { username: 'system' },
          createdAt: new Date()
        },
        comments: []
      });
    }

    // Tìm comment liên quan đến blog đó
    const comments = await Comment.find({ blog: blog._id }).sort({ createdAt: -1 });

    // Render đúng view bạn đang dùng
    res.render('mdb/blog/blog', {
      user: req.user,
      authUser: req.user,
      blog,
      comments
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// POST /mdb/blog/comment
router.post('/comment', ensureAuthenticated, async (req, res) => {
  try {
    const { id, comment } = req.body;

    const { Comment } = require('../models/comment');
    const { Blog } = require('../models/blog');

    const blog = await Blog.findById(id);
    if (!blog) {
      req.flash('error_msg', 'Blog not found');
      return res.redirect('/mdb/blogs');
    }

    const newComment = new Comment({
      comment,
      user: req.user,
      blog: blog._id
    });

    await newComment.save();

    // ✅ reload lại chính trang blog
    res.redirect('/mdb/blogs');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Something went wrong');
    res.redirect('/mdb/blogs');
  }
});


module.exports = router