const prisma = require('./prismaClient');

async function checkDuplicateFiles(files) {
  const duplicateFiles = [];
  const uniqueFiles = [];

  for (const file of files) {
    const fileHash = file.fileHash;
    const existingAttachment = await prisma.commentAttachment.findFirst({
      where: { fileHash },
    });

    if (existingAttachment) {
      duplicateFiles.push({
        existingUrl: existingAttachment.fileUrl,
        fileType: existingAttachment.fileType,
        fileName: file.originalname,
        fileHash: file.fileHash,
      });
    } else {
      uniqueFiles.push(file);
    }
  }

  return { duplicateFiles, uniqueFiles };
}

module.exports.createComment = async function createComment(
  taskId,
  personId,
  actualPersonId,
  message,
  files = [],
  reuseExistingFiles = false
) {
  try {
    reuseExistingFiles = Boolean(reuseExistingFiles);

    const { duplicateFiles, uniqueFiles } = await checkDuplicateFiles(files);

    if (duplicateFiles.length > 0 && !reuseExistingFiles) {
      console.log('throwing duplicate files error');
      const error = new Error('Duplicate files detected');
      error.code = 'DUPLICATE_FILES';
      error.duplicates = duplicateFiles;
      throw error;
    }

    const attachments = [
      // Add new unique files
      ...uniqueFiles.map((file) => ({
        fileUrl: file.path,
        fileType: file.mimetype,
        fileName: file.originalname,
        fileHash: file.fileHash,
      })),
    ];

    if (reuseExistingFiles && duplicateFiles.length > 0) {
      attachments.push(
        ...duplicateFiles.map((file) => ({
          fileUrl: file.existingUrl,
          fileType: file.fileType,
          fileName: file.fileName,
          fileHash: file.fileHash,
        }))
      );
    }

    // Create comment with attachments
    const comment = await prisma.comment.create({
      data: {
        taskId,
        personId,
        actualPersonId,
        message,
        commentAttachment: {
          create: attachments,
        },
      },
      include: {
        person: true,
        actualCommenter: true,
        commentAttachment: true,
        votes: true,
      },
    });

    return comment;
  } catch (error) {
    console.error('Error creating comment:', error);
    throw error;
  }
};

// Create a reply comment
module.exports.createReply = async function createReply(
  taskId,
  message,
  personId,
  actualPersonId,
  parentId
) {
  try {
    const comment = await prisma.comment.create({
      data: {
        taskId,
        message,
        personId,
        actualPersonId,
        parentId,
      },
      include: {
        person: true,
        actualCommenter: true,
        votes: true,
      },
    });
    console.log('Reply created:', comment);
    return comment;
  } catch (err) {
    console.error('Error creating reply:', err);
    throw err;
  }
};

module.exports.getCommentsByTaskId = function getCommentsByTaskId(taskId) {
  return prisma.comment
    .findMany({
      where: {
        taskId,
        parentId: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        person: true,
        actualCommenter: true,
        votes: true,
        commentAttachment: true,
        replies: {
          include: {
            person: true,
            actualCommenter: true,
            votes: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    })
    .then((comments) => {
      console.log(`Comments for task ID ${taskId}:`, comments);
      return comments;
    })
    .catch((err) => {
      console.error('Error retrieving comments:', err);
      throw err;
    });
};

module.exports.updateComment = function updateComment(id, message) {
  return prisma.comment
    .update({
      where: {
        id,
      },
      data: {
        message,
      },
    })
    .then((comment) => {
      console.log('Comment updated:', comment);
      return comment;
    })
    .catch((err) => {
      console.error('Error updating comment:', err);
      throw err;
    });
};

module.exports.deleteComment = function deleteComment(id) {
  return prisma.comment
    .delete({
      where: {
        id,
      },
    })
    .then((comment) => {
      console.log('Comment deleted:', comment);
      return comment;
    })
    .catch((err) => {
      console.error('Error deleting comment:', err);
      throw err;
    });
};

module.exports.sortByMostLikedCmtsIP12Hrs = function sortByMostLikedCmtsIP12Hrs(
  taskId
) {
  const time12HrsAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);

  return prisma.comment.findMany({
    where: {
      taskId: taskId,
      parentId: null,
      votes: {
        some: {
          voteType: 'LIKE',
          votedAt: {
            gte: time12HrsAgo,
          },
        },
      },
    },
    include: {
      person: true,
      actualCommenter: true,
      votes: {
        where: {
          voteType: 'LIKE',
          votedAt: {
            gte: time12HrsAgo,
          },
        },
      },
      replies: {
        include: {
          person: true,
          actualCommenter: true,
          votes: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
    orderBy: [
      {
        votes: {
          _count: 'desc',
        },
      },
      {
        createdAt: 'desc',
      },
    ],
  });
};

module.exports.sortLikedCmtsIDO = function sortLikedCmtsIDO(taskId) {
  return prisma.comment.findMany({
    where: {
      taskId: taskId,
      parentId: null,
    },
    include: {
      person: true,
      actualCommenter: true,
      votes: {
        where: {
          voteType: 'LIKE',
        },
      },
      replies: {
        include: {
          person: true,
          actualCommenter: true,
          votes: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
    orderBy: [
      {
        votes: {
          _count: 'desc',
        },
      },
      {
        createdAt: 'desc', // This secondary sort by creation date is to handle scenarios where the number of likes for some comments are the same but they are all created on different date and time. So this will sort those comments by displaying the ones that were created most recently, followed by the old comments.
      },
    ],
  });
};

module.exports.sortDislikedCmtsIDO = function sortDislikedCmtsIDO(taskId) {
  return prisma.comment.findMany({
    where: {
      taskId: taskId,
      parentId: null,
    },
    include: {
      person: true,
      actualCommenter: true,
      votes: {
        where: {
          voteType: 'DISLIKE',
        },
      },
      replies: {
        include: {
          person: true,
          actualCommenter: true,
          votes: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
    orderBy: [
      {
        votes: {
          _count: 'desc',
        },
      },
      {
        createdAt: 'desc', // This secondary sort by creation date is to handle scenarios where the number of likes for some comments are the same but they are all created on different date and time. So this will sort those comments by displaying the ones that were created most recently, followed by the old comments.
      },
    ],
  });
};

module.exports.getCommentAttachmentAnalytics =
  async function getCommentAttachmentAnalytics(taskId) {
    return prisma.comment
      .findMany({
        where: { taskId },
        include: {
          commentAttachment: true,
          votes: true,
          person: {
            select: { name: true },
          },
          replies: {
            include: {
              commentAttachment: true,
              votes: true,
              person: {
                select: { name: true },
              },
            },
          },
        },
      })
      .then((comments) => {
        // Aggregate all attachments including from replies
        const allAttachments = comments.flatMap((comment) => [
          ...comment.commentAttachment.map((att) => ({
            ...att,
            commenter: comment.person.name,
            votes: comment.votes.length,
          })),
          ...comment.replies.flatMap((reply) =>
            reply.commentAttachment.map((att) => ({
              ...att,
              commenter: reply.person.name,
              votes: reply.votes.length,
            }))
          ),
        ]);

        // Group by file type
        const byFileType = allAttachments.reduce((acc, att) => {
          const type = att.fileType.split('/')[0];
          if (!acc[type]) acc[type] = [];
          acc[type].push(att);
          return acc;
        }, {});

        // Calculate metrics
        const typeMetrics = Object.entries(byFileType).map(([type, files]) => ({
          type,
          count: files.length,
          topContributors: Object.entries(
            files.reduce((acc, file) => {
              acc[file.commenter] = (acc[file.commenter] || 0) + 1;
              return acc;
            }, {})
          )
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([name, count]) => ({ name, count })),
          engagement: {
            totalVotes: files.reduce((sum, file) => sum + file.votes, 0),
            avgVotesPerFile:
              files.reduce((sum, file) => sum + file.votes, 0) / files.length,
          },
        }));

        return {
          summary: {
            totalFiles: allAttachments.length,
            uniqueContributors: new Set(allAttachments.map((a) => a.commenter))
              .size,
            fileTypes: typeMetrics,
          },
          topEngagement: allAttachments
            .sort((a, b) => b.votes - a.votes)
            .slice(0, 5)
            .map((att) => ({
              fileName: att.fileName,
              fileType: att.fileType,
              commenter: att.commenter,
              votes: att.votes,
            })),
        };
      });
  };

module.exports.getReplyAnalytics = async function getReplyAnalytics(taskId) {
  return prisma.comment
    .findMany({
      where: {
        taskId,
        parentId: null,
      },
      include: {
        person: {
          select: { name: true },
        },
        commentAttachment: true,
        replies: {
          include: {
            person: {
              select: { name: true },
            },
            votes: true,
            commentAttachment: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
        votes: true,
      },
    })
    .then((comments) => {
      const replyMetrics = comments.map((comment) => {
        const replyTimes = comment.replies.map(
          (r) =>
            new Date(r.createdAt).getTime() -
            new Date(comment.createdAt).getTime()
        );

        return {
          commentId: comment.id,
          originalCommenter: comment.person.name,
          message: comment.message,
          metrics: {
            replyCount: comment.replies.length,
            avgReplyTimeMs: replyTimes.length
              ? replyTimes.reduce((a, b) => a + b, 0) / replyTimes.length
              : 0,
            attachmentCount: comment.commentAttachment
              ? comment.commentAttachment.length
              : 0,
            engagementScore:
              1 + // Score if parent comment exists
              (comment.votes ? comment.votes.length * 2 : 0) + // if got votes, give 2 points
              (comment.commentAttachment
                ? comment.commentAttachment.length * 2
                : 0) + // If got attachments, give 2 points
              (comment.replies ? comment.replies.length * 2 : 0) + // If got reply, give 2 points
              (comment.replies
                ? comment.replies.reduce(
                    (score, reply) =>
                      score + (reply.votes ? reply.votes.length : 0),
                    0
                  )
                : 0),
          },
          topResponders: Object.entries(
            comment.replies.reduce((acc, reply) => {
              acc[reply.person.name] = (acc[reply.person.name] || 0) + 1;
              return acc;
            }, {})
          )
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([name, count]) => ({ name, count })),
        };
      });

      return {
        overallMetrics: {
          totalReplies: replyMetrics.reduce(
            (sum, m) => sum + m.metrics.replyCount,
            0
          ),
          avgRepliesPerComment:
            replyMetrics.reduce((sum, m) => sum + m.metrics.replyCount, 0) /
            comments.length,
          avgReplyTimeMs:
            replyMetrics.reduce((sum, m) => sum + m.metrics.avgReplyTimeMs, 0) /
            comments.length,
        },
        mostEngagedComments: replyMetrics
          .sort((a, b) => b.metrics.engagementScore - a.metrics.engagementScore)
          .slice(0, 5),
      };
    });
};
