const Post = require('../models/Post.js');
const { validationResult } = require('express-validator');

const createPost = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { title, content, tags, category } = req.body;

   
    const postData = {
      title,
      content,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      category: category || 'Other',
      author: req.user._id,  
    };

   
    if (req.file) {
      postData.image = {
        url: req.file.path,       
        publicId: req.file.filename, 
      };
    }

    const post = await Post.create(postData);

    
    await post.populate('author', 'name avatar');

    res.status(201).json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getAllPosts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10, sortBy = 'createdAt' } = req.query;
    
    let query = { isPublished: true };

    if (search) {
      query.$text = { $search: search };
    }

   
    if (category) {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    
    const posts = await Post.find(query)
      .populate('author', 'name avatar')  
      .sort({ [sortBy]: -1 })             
      .skip(skip)
      .limit(parseInt(limit));

    
    const total = await Post.countDocuments(query);

    res.json({
      success: true,
      count: posts.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name avatar bio');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

   
    post.views += 1;
    await post.save();

    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this post' });
    }

    const { title, content, tags, category, isPublished } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (tags) updateData.tags = tags.split(',').map(t => t.trim());
    if (category) updateData.category = category;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    if (req.file) {
      updateData.image = { url: req.file.path, publicId: req.file.filename };
    }

    
    post = await Post.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('author', 'name avatar');

    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

   
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await post.deleteOne();

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createPost, getAllPosts, getPost, updatePost, deletePost };
