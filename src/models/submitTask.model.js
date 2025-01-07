const prisma = require('./prismaClient');
const auditLogModel = require('./auditLog.model');
//this is incomplete
//automatically update task status to completed
module.exports.createAssignment = function createAssignment(
  file,
  taskId,
  userId
) {
  return (
    prisma.assignment
      .create({
        data: {
          fileName: file.originalname,
          mimeType: file.mimetype,
          fileData: file.buffer,
          taskId: parseInt(taskId),
          userId: parseInt(userId),
        },
      })
      .then((assignment) => {
        console.log('Assignment Created: ', assignment);
      })
      //set task to completed
      .then(
        prisma.task
          .update({
            where: { id: parseInt(taskId) },
            data: { statusId: 3 },
          })
          .then((task) => {
            console.log(`${task} status has been been updated to completed`);
          })
          .catch((error) => {
            console.log(`Error updating task status to completed: ${error}`);
          })
      )
      .catch((error) => {
        console.log(`Error creating assignment: ${error}`);
      })
  );
};

module.exports.getAllAssignments = function getAllAssignments() {
  return prisma.assignment
    .findMany({ orderBy: { id: 'asc' } })
    .then((assignments) => {
      console.log('All Assignments: ', assignments);
      return assignments;
    });
};

module.exports.getAssignmentById = function getAssignmentById(id) {
  return prisma.assignment
    .findUniqueOrThrow({ where: { id: id } })
    .then((assignment) => {
      console.log('Single Assignment: ', assignment);
      return assignment;
    });
};
