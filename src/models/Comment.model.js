const prisma = require('./prismaClient')

module.exports.createComment = function createComment (taskId, personId, actualPersonId, message) {
  return prisma.comment
    .create({
      data: {
        taskId,
        personId,
        actualPersonId,
        message 
      }
    })
    .then(comment => {
      console.log('Comment created:', comment)
      return comment
    })
    .catch(err => {
      console.error('Error creating comment:', err)
      throw err
    })
}

module.exports.getCommentsByTaskId = function getCommentsByTaskId (taskId) {
  return prisma.comment
    .findMany({
      where: {
        taskId
      },
      orderBy: {
        createdAt: 'asc'
      },
      include: {
        person: true,
        actualCommenter: true
      }
    })
    .then(comments => {
      console.log(`Comments for task ID ${taskId}:`, comments)
      return comments
    })
    .catch(err => {
      console.error('Error retrieving comments:', err)
      throw err
    })
}

module.exports.updateComment = function updateComment (id, message) {
  return prisma.comment
    .update({
      where: {
        id
      },
      data: {
        message
      } 
    })
    .then(comment => {
      console.log('Comment updated:', comment)
      return comment
    })
    .catch(err => {
      console.error('Error updating comment:', err)
      throw err
    })
}

module.exports.deleteComment = function deleteComment (id) {
  return prisma.comment
    .delete({
      where: {
        id
      }
    })
    .then(comment => {
      console.log('Comment deleted:', comment)
      return comment
    })
    .catch(err => {
      console.error('Error deleting comment:', err)
      throw err
    })
}
