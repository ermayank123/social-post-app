const mongoose = require('mongoose');

// Collection 2: posts (likes and comments are embedded, so only 2 collections are used)
const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, default: '', trim: true, maxlength: 1000 },
    image: { type: String, default: '' }, // base64 data URL
    likes: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: String,
      },
    ],
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: String,
        text: { type: String, required: true, maxlength: 500 },
        createdAt: { type: Date, default: Date.now },
        // likes on this comment
        likes: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, username: String }],
        // replies to this comment (one level, each reply can be liked too)
        replies: [
          {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            username: String,
            text: { type: String, required: true, maxlength: 500 },
            createdAt: { type: Date, default: Date.now },
            likes: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, username: String }],
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
