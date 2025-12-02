const express = require('express')
const router = express.Router()

const { ensureAuthenticated } = require("../conf/auth.js")


router.get('/', ensureAuthenticated, (req, res) => {
    res.render('mdb/home', { user: req.user });
})


router.use('/movies', require('./movie'))
router.use('/profile', require('./profile'))
router.use('/ratings', require('./rating'))
router.use('/users', require('./user'))
router.use('/blogs', require('./blog'))  // endpoint mdb/blogs sẽ đc xử lý bởi controllers/blog.js 
// router.get('/blogs', (req, res) => {
//     res.render('mdb/blog/blogs', { user: req.user });
// });
router.use('/comment', require('./comment'))


module.exports = router