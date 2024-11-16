const express = require('express')
const router = express.Router()
const {
  createComment,
  getCommentsByTaskId,
  updateComment,
  deleteComment
} = require('../models/Comment.model')

// Create a new comment
router.post('/', (req, res, next) => {
  const { taskId, userName, message } = req.body

  if (taskId <= 0 || !taskId || !userName || !message) {
    return res
      .status(400)
      .json({ error: 'Invalid field inputs: taskId, userName, or message' })
  } 

  createComment(taskId, userName, message)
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
          .json({ error: 'No comments found for the specified Task ID.' })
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
router.put('/:id', (req, res, next) => {
  const { id } = req.params
  const { message } = req.body

  if (!message) {
    return res
      .status(400)
      .json({ error: 'Message is required to update the comment.' })
  }

  updateComment(parseInt(id), message)
    .then(comment => {
      if (!comment) {
        return res.status(404).json({ error: 'Comment not found.' })
      }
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
router.delete('/:id', (req, res, next) => {
  const { id } = req.params

  deleteComment(parseInt(id))
    .then(deleted => {
      if (!deleted) {
        return res.status(404).json({ error: 'Comment not found.' })
      }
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
