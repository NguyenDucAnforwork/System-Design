const mongoose = require('mongoose')
const express = require('express')
const expressEjsLayout = require('express-ejs-layouts')
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
require("./conf/passport")(passport)

const dotenv = require('dotenv');
dotenv.config();

const db = process.env.DB
const app = express()
const port = process.env.PORT || 3001


mongoose.connect(db, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        app.listen(port)
        console.log('Database connected!!')
    })
    .catch(err => console.log(err))


app.set('view engine', 'ejs');
app.use(express.json()); // <-- Bắt buộc để đọc body từ fetch()

app.use(expressEjsLayout)
app.use(express.static('public')) // Serve static files
app.use(express.urlencoded({ extended: false }))
app.use(session({
    secret: 'secret',
    resave: true,
    saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());

app.use(flash());
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    next();
})

// Inject view helpers into templates
app.use(require('./middleware/viewHelpers'));


app.use('/', require('./routes/index'))
app.use('/auth', require('./routes/auth'))
app.use('/uploads', express.static('public/uploads'));

app.use('/admin', require('./routes/admin'))
app.use('/mdb', require('./routes/mdb'))
app.use('/mdb', require('./routes/purchase'))
app.use('/wishlist', require('./routes/wishlist'))
app.use('/recommendations', require('./routes/recommendation'))

app.use((req, res) => {
    res.status(400).render('404')
})