const express = require('express');
const router = express.Router();
const {
  addVote,
  getVotesForComment,
  removeVote,
} = require('../models/CommentVote.model');

// Add or update a vote (Upsert model)
router.post('/', (req, res) => {
  const { commentId, personId, voteType } = req.body;

  if (!commentId || !personId || !voteType) {
    return res.status(400).json({
      error: 'Missing required fields: commentId, personId, and voteType',
    });
  }

  addVote(parseInt(commentId), parseInt(personId), voteType)
    .then((vote) => {
      res.status(201).json({
        message: 'Vote added/updated successfully',
        vote: vote,
      });
    })
    .catch((err) => {
      console.error('Error adding/updating vote:', err);
      res.status(500).json({
        error: 'An error occurred while adding/updating your vote.',
      });
    });
});

// Get the number of likes and dislikes for a comment
router.get('/:commentId/:personId', (req, res) => {
  const { commentId, personId } = req.params;

  if (!commentId || !personId) {
    return res.status(400).json({
      error: 'Missing required fields: commentId and personId',
    });
  }

  getVotesForComment(parseInt(commentId), parseInt(personId))
    .then(([voteCounts, userVote]) => {
      res.status(200).json({
        voteCounts: voteCounts,
        userVote: userVote,
      });
    })
    .catch((err) => {
      console.error('Error getting votes:', err);
      res.status(500).json({
        error: 'An error occurred while retrieving votes',
      });
    });
});

// Remove a like or dislike for a comment
router.delete('/:commentId/:personId', (req, res) => {
  const { commentId, personId } = req.params;

  if (!commentId || !personId) {
    return res.status(400).json({
      error: 'Missing required fields: commentId and personId',
    });
  }

  removeVote(parseInt(commentId), parseInt(personId))
    .then(() => {
      res.status(204).send();
    })
    .catch((err) => {
      console.error('Error deleting vote:', err);
      res.status(500).json({
        error: 'An error occurred while deleting the vote',
      });
    });
});

module.exports = router;
