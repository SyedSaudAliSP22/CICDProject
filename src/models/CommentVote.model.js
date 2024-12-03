const prisma = require('./prismaClient')

const vote_types = {
  LIKE: 'LIKE',
  DISLIKE: 'DISLIKE'
}

// Create/Update vote (using upsert to handle both cases)
module.exports.addVote = function addVote (commentId, personId, voteType) {  
  return prisma.commentVote
    .upsert({
      where: {
        commentId_personId: {
          commentId: commentId,
          personId: personId
        }
      },
      update: {
        voteType: voteType
      },
      create: {
        commentId: commentId,
        personId: personId,
        voteType: voteType
      }
    })
}

/// Get vote counts and user's vote status
module.exports.getVotesForComment = function getVotesForComment (commentId, personId) {
  return prisma.
    $transaction([
      // Get total counts
      prisma.commentVote.groupBy({
        by: ['voteType'],
        where: { commentId },
        _count: { voteType: true }
      }),
      // Get user's vote if exists
      prisma.commentVote.findUnique({
        where: {
          commentId_personId: {
            commentId,
            personId
          }
        }
      })
    ])
}

// Delete a vote
module.exports.deleteVote = function deleteVote (commentId, personId) {
  return prisma.commentVote
    .delete({
      where: {
        commentId_personId: {
          commentId,
          personId
        }
      }
    })
}
