const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      minlength: [10, 'Content must be at least 10 characters'],
    },
    image: {
      url: { type: String, default: '' },       
      publicId: { type: String, default: '' },   
    },
    author: {
      
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',          
      required: true,
    },
    tags: {
      type: [String],   
      default: [],
    },
    category: {
      type: String,
      enum: ['Technology', 'Travel', 'Food', 'Health', 'Business', 'Other'],
      default: 'Other',
    },
    isPublished: {
      type: Boolean,
      default: true,  
    },
    views: {
      type: Number,
      default: 0,   
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);


PostSchema.index({ title: 'text', content: 'text' });


PostSchema.index({ author: 1 });

module.exports = mongoose.model('Post', PostSchema);
