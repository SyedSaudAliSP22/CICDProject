const prisma = require('./prismaClient');

//automatically update task status to completed or overdue
module.exports.createAssignment = function createAssignment(
  file,
  taskId,
  userId
) {
  return prisma.assignment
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
      return prisma.task
        .findUniqueOrThrow({
          where: { id: parseInt(taskId) },
        })
        .then((task) => {
          //set task status to completed or overdue
          if (new Date(task.dueAt) >= new Date(assignment.submittedAt)) {
            prisma.task
              .update({
                where: { id: parseInt(taskId) },
                data: { statusId: 3 },
              })
              .then((task) => {
                console.log(
                  `${task} status has been been updated to completed`
                );
              })
              .catch((error) => {
                console.log(
                  `Error updating task status to completed: ${error}`
                );
              });
          } else {
            prisma.task
              .update({
                where: { id: parseInt(taskId) },
                data: { statusId: 5 },
              })
              .then((task) => {
                console.log(`${task} status has been been updated to overdue`);
              })
              .catch((error) => {
                console.log(`Error updating task status to overdue: ${error}`);
              });
          }
        });
    })
    .catch((error) => {
      console.log(`Error creating assignment: ${error}`);
    });
};

module.exports.getAllAssignments = function getAllAssignments() {
  return prisma.assignment
    .findMany({ orderBy: { id: 'asc' }, include: { task: true, person: true } })
    .then((assignments) => {
      console.log('All Assignments: ', assignments);
      return assignments;
    })
    .catch((error) => {
      console.log(`Error getting all Assignments: ${error}`);
    });
};

module.exports.getAssignmentById = function getAssignmentById(id) {
  return prisma.assignment
    .findUniqueOrThrow({ where: { id: id } })
    .then((assignment) => {
      console.log('Single Assignment: ', assignment);
      return assignment;
    })
    .catch((error) => {
      console.log('Error getting single Assignment: ', error);
    });
};

module.exports.deleteAssignmentById = function deleteAssignmentById(id) {
  return prisma.assignment
    .delete({ where: { id } })
    .then((assignment) => {
      console.log('Assignment Deleted: ', assignment);
    })
    .catch((error) => {
      console.log('Error deleting single Assignment: ', error);
    });
};

module.exports.gradeAssignmentById = function gradeAssignmentById(id, grade) {
  return prisma.task
    .update({
      where: { id },
      data: { grade: grade },
    })
    .then((assignment) => {
      console.log('Assignment Graded: ', assignment);
    })
    .catch((error) => {
      console.log('Error grading Assignment: ', error);
    });
};

module.exports.getAvgGrade = function getAvgGrade() {
  return prisma.task
    .aggregate({ _avg: { grade: true } })
    .then((grade) => {
      console.log('Average Grade: ', grade);
      return grade;
    })
    .catch((error) => {
      console.log('Error getting average grades: ', error);
    });
};
