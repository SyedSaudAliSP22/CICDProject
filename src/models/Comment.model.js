const prisma = require('./prismaClient');

async function checkDuplicateFiles(files) {
  const duplicateFiles = [];
  const uniqueFiles = [];

  for (const file of files) {
    const fileHash = file.fileHash;
    const existingAttachment = await prisma.commentAttachment.findFirst({
      where: { fileHash }
    });

    if (existingAttachment) {
      duplicateFiles.push({
        existingUrl: existingAttachment.fileUrl,
        fileType: existingAttachment.fileType,
        fileName: file.originalname,
        fileHash: file.fileHash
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
      console.log("throwing duplicate files error");
      const error = new Error('Duplicate files detected');
      error.code = 'DUPLICATE_FILES';
      error.duplicates = duplicateFiles;
      throw error;
    }

     const attachments = [
      // Add new unique files
      ...uniqueFiles.map(file => ({
        fileUrl: file.path,
        fileType: file.mimetype,
        fileName: file.originalname,
        fileHash: file.fileHash
      }))
    ];

    if (reuseExistingFiles && duplicateFiles.length > 0) {
      attachments.push(...duplicateFiles.map(file => ({
        fileUrl: file.existingUrl,
        fileType: file.fileType,
        fileName: file.fileName,
        fileHash: file.fileHash
      })));
    }

    // Create comment with attachments
    const comment = await prisma.comment.create({
      data: {
        taskId,
        personId,
        actualPersonId,
        message,
        commentAttachment: {
          create: attachments
        }
      },
      include: {
        person: true,
        actualCommenter: true,
        commentAttachment: true,
        votes: true
      }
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
    const comment = await prisma.comment
      .create({
        data: {
          taskId,
          message,
          personId,
          actualPersonId,
          parentId
        },
        include: {
          person: true,
          actualCommenter: true,
          votes: true
        }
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
            votes: true
          },
          orderBy: {
            createdAt: 'asc'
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

module.exports.sortByMostLikedCmtsIP12Hrs = function sortByMostLikedCmtsIP12Hrs(taskId) {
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
          votes: true
        },
        orderBy: {
          createdAt: 'asc'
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
          votes: true
        },
        orderBy: {
          createdAt: 'asc'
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
          votes: true
        },
        orderBy: {
          createdAt: 'asc'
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
