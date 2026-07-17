
const express = require('express');
const { toggleLike, getLikeStatus } = require('../controllers/likeController.js');
const { protect } = require('../middleware/auth.js');

const router = express.Router({ mergeParams: true });

router.route('/:postId/like')
  .get(protect, getLikeStatus)   
  .post(protect, toggleLike);    

module.exports = router;
