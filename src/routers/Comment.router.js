const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/jwtMiddleware');
const { upload, generateFileHash } = require('../middleware/uploadMiddleware');
const {
  createComment,
  createReply,
  getCommentsByTaskId,
  updateComment,
  deleteComment,
  sortByMostLikedCmtsIP12Hrs,
  sortLikedCmtsIDO,
  sortDislikedCmtsIDO,
  getCommentAttachmentAnalytics,
  getReplyAnalytics,
} = require('../models/Comment.model');

router.post('/', verifyToken, upload.array('files', 5), async (req, res) => {
  const { taskId, personId, message } = req.body;
  const reuseExistingFiles = req.body.reuseExistingFiles === 'true';
  const actualPersonId = parseInt(res.locals.member_id);

  try {
    // Basic validation
    if (!actualPersonId) {
      return res.status(401).json({ error: 'User authentication required.' });
    }

    if (!taskId || !personId || !message) {
      return res.status(400).json({
        error: 'Invalid values provided: taskId, personId, or message',
      });
    }

    const invalidFiles = req.files.filter((file) => {
      if (file.mimetype === 'video/mp4') {
        return file.size > 100 * 1024 * 1024;
      }
      return file.size > 10 * 1024 * 1024;
    });

    if (invalidFiles.length > 0) {
      return res.status(400).json({
        error:
          'File size exceeded! Images and videos must be under 10MB and 100MB respectively.',
      });
    }

    // Add file hashes to uploaded files
    const filesWithHash = (req.files || []).map((file) => ({
      ...file,
      fileHash: generateFileHash(file),
    }));

    const comment = await createComment(
      parseInt(taskId),
      parseInt(personId),
      actualPersonId,
      message,
      filesWithHash,
      reuseExistingFiles
    );

    res.status(201).json({
      message: 'Comment successfully created.',
      comment,
    });
  } catch (error) {
    if (error.code === 'DUPLICATE_FILES') {
      return res.status(409).json({
        error: 'Duplicate files detected',
        duplicates: error.duplicates,
      });
    }

    console.error('Error creating comment:', error);
    res.status(500).json({
      error: 'An error occurred while creating the comment.',
    });
  }
});

// Create a reply comment
router.post('/:commentId/reply', verifyToken, (req, res) => {
  const { commentId } = req.params;
  const { taskId, message, personId } = req.body;
  const actualPersonId = parseInt(res.locals.member_id);

  if (!actualPersonId) {
    return res.status(401).json({ error: 'User authentication required.' });
  }

  if (!commentId || !taskId || !personId || !message) {
    return res.status(400).json({
      error: 'Invalid values provided: commentId, taskId, personId, or message',
    });
  }

  createReply(
    parseInt(taskId),
    message,
    parseInt(personId),
    actualPersonId,
    parseInt(commentId)
  )
    .then((comment) => {
      res.status(201).json({
        message: 'Reply added successfully',
        comment: comment,
      });
    })
    .catch((err) => {
      console.error('Error adding reply:', err);
      res.status(500).json({
        error: 'An error occurred while adding the reply.',
      });
    });
});

// Retrieve comments by taskId
router.get('/:taskId', (req, res) => {
  const { taskId } = req.params;

  if (!taskId) {
    return res.status(400).json({ error: 'Task ID is required.' });
  }

  getCommentsByTaskId(parseInt(taskId))
    .then((comments) => {
      if (!comments || comments.length === 0) {
        return res.status(404).json({
          error: 'No comments found for the specified Task ID.',
          comments: comments,
        });
      }
      res.status(200).json({
        message: 'Comments successfully retrieved.',
        comments: comments,
      });
    })
    .catch((err) => {
      console.error(err);
      res
        .status(500)
        .json({ error: 'An error occurred while retrieving the comments.' });
    });
});

// Update a comment
router.put('/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message) {
    return res
      .status(400)
      .json({ error: 'Message is required to update the comment.' });
  }

  updateComment(parseInt(id), message)
    .then((comment) => {
      res.status(200).json({
        message: 'Comment successfully updated.',
        comment: comment,
      });
    })
    .catch((err) => {
      console.error(err);
      res
        .status(500)
        .json({ error: 'An error occurred while updating the comment.' });
    });
});

// Delete a comment
router.delete('/:id', verifyToken, (req, res) => {
  const { id } = req.params;

  deleteComment(parseInt(id))
    .then(() => {
      res.status(204).send();
    })
    .catch((err) => {
      console.error(err);
      res
        .status(500)
        .json({ error: 'An error occurred while deleting the comment.' });
    });
});

// Get the trending comments in the past 12 hours
router.get('/:taskId/trending', (req, res) => {
  const { taskId } = req.params;

  if (!taskId) {
    return res.status(400).json({ error: 'Task ID is required.' });
  }

  sortByMostLikedCmtsIP12Hrs(parseInt(taskId))
    .then((comments) => {
      res.status(200).json({
        message:
          'Sorted the most trending comments in the past 12 hours successfully.',
        comments: comments,
      });
    })
    .catch((err) => {
      console.error(
        'Error sorting most trending comments in the past 12 hours:',
        err
      );
      res.status(500).json({
        error:
          'An error occurred while trying to sort the most trending comments in the past 12 hours.',
      });
    });
});

// Sort the comments' number of likes in desc order
router.get('/:taskId/mostLiked', (req, res) => {
  const { taskId } = req.params;
  if (!taskId) {
    return res.status(400).json({ error: 'Task ID is required.' });
  }
  sortLikedCmtsIDO(parseInt(taskId))
    .then((comments) => {
      res.status(200).json({
        message: 'Sorted by most liked comments successfully.',
        comments: comments,
      });
    })
    .catch((err) => {
      console.error('Error sorting by most liked comments:', err);
      res.status(500).json({
        error: 'An error occurred while sorting by most liked comments.',
      });
    });
});

// Sort the comments' number of dislikes in desc order
router.get('/:taskId/mostDisliked', (req, res) => {
  const { taskId } = req.params;
  if (!taskId) {
    return res.status(400).json({ error: 'Task ID is required.' });
  }
  sortDislikedCmtsIDO(parseInt(taskId))
    .then((comments) => {
      res.status(200).json({
        message: 'Sorted by most disliked comments successfully.',
        comments: comments,
      });
    })
    .catch((err) => {
      console.error('Error sorting by most disliked comments:', err);
      res.status(500).json({
        error: 'An error occurred while sorting by most disliked comments.',
      });
    });
});

router.get('/task/:taskId/attachments', verifyToken, async (req, res) => {
  try {
    const analytics = await getCommentAttachmentAnalytics(
      parseInt(req.params.taskId)
    );
    res.json(analytics);
  } catch (error) {
    console.error('Error getting attachment analytics:', error);
    res.status(500).json({ error: 'Failed to get attachment analytics' });
  }
});

router.get('/task/:taskId/replies', verifyToken, async (req, res) => {
  try {
    const analytics = await getReplyAnalytics(parseInt(req.params.taskId));
    res.json(analytics);
  } catch (error) {
    console.error('Error getting reply analytics:', error);
    res.status(500).json({ error: 'Failed to get reply analytics' });
  }
});

module.exports = router;
