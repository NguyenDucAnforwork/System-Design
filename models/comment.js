const mongoose = require('mongoose');
const Schema = mongoose.Schema

const { UserSchema } = require('./user')

const CommentSchema = new Schema({
    comment: {
        type: String,
        required: true
    },
    user: {
        type: UserSchema,
        required: true
    },
    blog: {
        type: mongoose.Schema.Types.ObjectID,
        required: true,
        ref: 'Blog'
    },
    date: { // From diagram (alias for createdAt)
        type: Date,
        get: function() { return this.createdAt; }
    }
}, {
    timestamps: true
})

// Comment methods from diagram
CommentSchema.methods.edit = function(newContent) {
    // Edit comment
    this.comment = newContent;
    return this.save();
};

const Comment = mongoose.model('Comment', CommentSchema)

module.exports = { CommentSchema, Comment }