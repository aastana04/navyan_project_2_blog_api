
const Like = require('../models/Like.js');
const Post = require('../models/Post.js');

const toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });


    const existingLike = await Like.findOne({ user: req.user._id, post: postId });

    if (existingLike) {
      
      await existingLike.deleteOne();
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } });

      return res.json({
        success: true,
        liked: false,
        message: 'Post unliked',
        likesCount: post.likesCount - 1,
      });
    } else {
    
      await Like.create({ user: req.user._id, post: postId });
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } });

      return res.json({
        success: true,
        liked: true,
        message: 'Post liked',
        likesCount: post.likesCount + 1,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getLikeStatus = async (req, res) => {
  try {
    const liked = await Like.findOne({ user: req.user._id, post: req.params.postId });
    const post = await Post.findById(req.params.postId).select('likesCount');

    res.json({ success: true, liked: !!liked, likesCount: post.likesCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { toggleLike, getLikeStatus };
