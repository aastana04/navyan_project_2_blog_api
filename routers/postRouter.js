const express = require('express');
const { body } = require('express-validator');
const { createPost, getAllPosts, getPost, updatePost, deletePost } = require('../controllers/postController.js');
const { protect } = require('../middleware/auth.js');
const { upload } = require('../middleware/upload.js');

const router = express.Router();

router.get('/', getAllPosts);
router.get('/:id', getPost);


router.post('/',
  protect,
  upload.single('image'),  
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').isLength({ min: 10 }).withMessage('Content min 10 chars'),
  ],
  createPost
);

router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
