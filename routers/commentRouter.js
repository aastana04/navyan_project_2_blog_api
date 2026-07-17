
const express = require('express');
const { body } = require('express-validator');
const { addComment, getComments, deleteComment } = require('../controllers/commentController.js');
const { protect } = require('../middleware/auth.js');

const router = express.Router({ mergeParams: true }); 

router.get('/', getComments);

router.post('/',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment cannot be empty')],
  addComment
);

router.delete('/:id', protect, deleteComment);

module.exports = router;
