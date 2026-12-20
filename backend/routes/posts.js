const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/posts?page=1&limit=10  -> public feed, newest first, paginated
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 30);

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(),
    ]);

    res.json({ posts, page, total, hasMore: page * limit < total });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not load posts' });
  }
});

// GET /api/posts/stats/me -> total likes/comments/posts for the logged-in user's own posts
router.get('/stats/me', auth, async (req, res) => {
  try {
    const [row] = await Post.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: null,
          posts: { $sum: 1 },
          likes: { $sum: { $size: '$likes' } },
          comments: { $sum: { $size: '$comments' } },
        },
      },
    ]);
    res.json({ posts: row?.posts || 0, likes: row?.likes || 0, comments: row?.comments || 0 });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not load stats' });
  }
});

// POST /api/posts  -> create (text, image, or both)
router.post('/', auth, async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    const image = req.body.image || '';

    if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
    if (image && !image.startsWith('data:image/')) return res.status(400).json({ message: 'Invalid image' });

    const post = await Post.create({ user: req.user.id, username: req.user.username, text, image });
    res.status(201).json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not create post' });
  }
});

// PUT /api/posts/:id/like  -> toggle like for the logged-in user
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const idx = post.likes.findIndex((l) => String(l.user) === req.user.id);
    if (idx >= 0) post.likes.splice(idx, 1);
    else post.likes.push({ user: req.user.id, username: req.user.username });

    await post.save();
    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not update like' });
  }
});

// POST /api/posts/:id/comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ user: req.user.id, username: req.user.username, text });
    await post.save();
    res.status(201).json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not add comment' });
  }
});

// Helper: toggle the logged-in user's like inside a likes array
function toggleLike(likes, user) {
  const idx = likes.findIndex((l) => String(l.user) === user.id);
  if (idx >= 0) likes.splice(idx, 1);
  else likes.push({ user: user.id, username: user.username });
}

// PUT /api/posts/:id/comments/:commentId/like -> like/unlike a comment
router.put('/:id/comments/:commentId/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const comment = post && post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    toggleLike(comment.likes, req.user);
    await post.save();
    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not update like' });
  }
});

// POST /api/posts/:id/comments/:commentId/reply -> reply to a comment
router.post('/:id/comments/:commentId/reply', auth, async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Reply cannot be empty' });
    const post = await Post.findById(req.params.id);
    const comment = post && post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    comment.replies.push({ user: req.user.id, username: req.user.username, text });
    await post.save();
    res.status(201).json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not add reply' });
  }
});

// PUT /api/posts/:id/comments/:commentId/replies/:replyId/like -> like/unlike a reply
router.put('/:id/comments/:commentId/replies/:replyId/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const comment = post && post.comments.id(req.params.commentId);
    const reply = comment && comment.replies.id(req.params.replyId);
    if (!reply) return res.status(404).json({ message: 'Reply not found' });
    toggleLike(reply.likes, req.user);
    await post.save();
    res.json(post);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Could not update like' });
  }
});

module.exports = router;
