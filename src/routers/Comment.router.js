const express = require('express')
const router = express.Router()
const { verifyToken } = require('../middleware/jwtMiddleware')
const {
  createComment,
  getCommentsByTaskId,
  updateComment,
  deleteComment
} = require('../models/Comment.model')

// Create a new comment
router.post('/', verifyToken, (req, res, next) => {
  const { taskId, personId, message } = req.body
  const actualPersonId = parseInt(res.locals.member_id) 

  if (!actualPersonId) {
    return res.status(401).json({ error: 'User authentication required.' })
  }

  if (taskId <= 0 || !taskId || !personId || !message) {
    return res
      .status(400)
      .json({ error: 'Invalid values provided: taskId, personId, or message' })
  } 

  createComment(taskId, personId, actualPersonId, message)
    .then(comment => {
      res.status(201).json({
        message: 'Comment successfully created.',
        comment: comment
      })
    })
    .catch(err => {
      console.error(err)
      res
        .status(500)
        .json({ error: 'An error occurred while creating the comment.' })
    })
})

// Retrieve comments by taskId
router.get('/:taskId', (req, res, next) => {
  const { taskId } = req.params

  if (!taskId) {
    return res.status(400).json({ error: 'Task ID is required.' })
  }

  getCommentsByTaskId(parseInt(taskId))
    .then(comments => {
      if (!comments || comments.length === 0) {
        return res
          .status(404)
          .json({
            error: 'No comments found for the specified Task ID.',
            comments: comments
          })
      }
      res.status(200).json({
        message: 'Comments successfully retrieved.',
        comments: comments
      })
    })
    .catch(err => {
      console.error(err)
      res
        .status(500)
        .json({ error: 'An error occurred while retrieving the comments.' })
    })
})

// Update a comment
router.put('/:id', verifyToken, (req, res, next) => {
  const { id } = req.params
  const { message } = req.body

  if (!message) {
    return res
      .status(400)
      .json({ error: 'Message is required to update the comment.' })
  }

  updateComment(parseInt(id), message)
    .then(comment => {
      res.status(200).json({
        message: 'Comment successfully updated.',
        comment: comment
      })
    })
    .catch(err => {
      console.error(err)
      res
        .status(500)
        .json({ error: 'An error occurred while updating the comment.' })
    })
})

// Delete a comment
router.delete('/:id', verifyToken, (req, res, next) => {
  const { id } = req.params

  deleteComment(parseInt(id))
    .then(deleted => {
      res.status(204).send()
    })
    .catch(err => {
      console.error(err)
      res
        .status(500)
        .json({ error: 'An error occurred while deleting the comment.' })
    })
})

module.exports = router
