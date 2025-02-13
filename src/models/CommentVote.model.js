const prisma = require('./prismaClient');

// Use upsert to handle the cases for both create and update commentVotes
// Reference: https://www.prisma.io/docs/orm/prisma-client/queries/crud
module.exports.addVote = function addVote(commentId, personId, voteType) {
  return prisma.commentVote.upsert({
    where: {
      // eslint-disable-next-line camelcase
      commentId_personId: {
        commentId: commentId,
        personId: personId,
      },
    },
    update: {
      voteType: voteType,
    },
    create: {
      commentId: commentId,
      personId: personId,
      voteType: voteType,
    },
  });
};

// Get number of likes and dislikes and user's vote status
// Reference: https://www.prisma.io/docs/orm/prisma-client/queries/transactions#transactions-overview
module.exports.getVotesForComment = function getVotesForComment(commentId, personId) {
  return prisma.$transaction([
    // Get total number of likes and dislikes
    prisma.commentVote.groupBy({
      by: ['voteType'],
      where: { commentId },
      _count: { voteType: true },
    }),
    // Get user's vote if user has voted for each comment so that the respective icon can be filled when the comments are displayed to the user
    prisma.commentVote.findUnique({
      where: {
        // eslint-disable-next-line camelcase
        commentId_personId: {
          commentId,
          personId,
        },
      },
    }),
  ]);
};

// Remove a vote
module.exports.removeVote = function removeVote(commentId, personId) {
  return prisma.commentVote.delete({
    where: {
      // eslint-disable-next-line camelcase
      commentId_personId: {
        commentId,
        personId,
      },
    },
  });
};
