const prisma = require('./prismaClient');
const auditLogModel = require('./auditLog.model');

module.exports.createTask = function createTask(
  name,
  statusId,
  assignedPersonId = [],
  dueAt,
  changedBy
) {
  // Reference: https://www.prisma.io/docs/orm/prisma-schema/data-model/relations/many-to-many-relations#explicit-many-to-many-relations
  return prisma.task
    .create({
      data: {
        name,
        statusId,
        persons: {
          create: assignedPersonId.map((personId) => ({
            person: { connect: { id: personId } },
          })),
        },
        dueAt,
      },
      include: {
        persons: true,
      },
    })
    .then((task) => {
      console.log('Task created:', task);

      const newData = {
        ...task,
        assignments: task.persons.map((person) => ({
          personId: person.personId,
          assignedAt: person.assignedAt,
        })),
      };

      return auditLogModel
        .createAuditLog({
          transactionId: `task-${task.id}`,
          tableName: 'Task',
          recordId: task.id,
          operation: 'CREATE',
          newData,
          changedBy,
        })
        .then(() => task);
    });
};

module.exports.createTaskAssignment = function createTaskAssignment(
  taskId,
  personId,
  changedBy
) {
  return prisma.taskAssignment
    .create({
      data: {
        taskId,
        personId,
      },
    })
    .then((taskAssignment) => {
      console.log('Task assignment created:', taskAssignment);

      return auditLogModel
        .createAuditLog({
          transactionId: `task-${taskId}`,
          tableName: 'TaskAssignment',
          recordId: taskAssignment.id,
          operation: 'CREATE_ASSIGNEE',
          oldData: null,
          newData: taskAssignment,
          changedBy,
        })
        .then(() => taskAssignment);
    });
};

module.exports.getAllTasks = function getAllTasks() {
  return prisma.task
    .findMany({
      orderBy: {
        id: 'asc',
      },
      include: {
        status: true,
        persons: {
          include: {
            person: true,
          },
        },
        dependencies: {
          orderBy: {
            dependsOnTaskId: 'asc',
          },
          include: {
            dependsOnTask: true,
          },
        },
      },
    })
    .then((tasks) => {
      console.log('All tasks:', tasks);
      return tasks;
    });
};

module.exports.getTaskById = function getTaskById(pid) {
  return prisma.task
    .findUnique({
      where: {
        id: pid,
      },
    })
    .then((task) => {
      console.log('Single Task:', task);
      return task;
    });
};

module.exports.getTasksByStatus = function getTasksByStatus(statusId) {
  return prisma.task
    .findMany({
      where: { statusId },
      include: {
        status: true,
        persons: {
          include: {
            person: true,
          },
        },
      },
    })
    .then((tasks) => {
      console.log(`Tasks with status ID ${statusId}:`, tasks);
      return tasks;
    });
};

module.exports.updateTask = function updateTask(id, data, changedBy) {
  return prisma.task.findUnique({ where: { id } }).then((task) => {
    if (!task) {
      throw new Error(`Task with ID ${id} not found.`);
    }

    const oldData = { ...task };

    return prisma.task
      .update({
        where: { id },
        data,
      })
      .then((updatedTask) => {
        console.log('Task updated:', updatedTask);

        return auditLogModel
          .createAuditLog({
            transactionId: `task-${updatedTask.id}`,
            tableName: 'Task',
            recordId: updatedTask.id,
            operation: 'UPDATE',
            oldData,
            newData: updatedTask,
            changedBy,
          })
          .then(() => updatedTask);
      });
  });
};

module.exports.deleteTask = function deleteTask(id, changedBy) {
  return prisma.$transaction(async (prisma) => {
    const task = await prisma.task.findUnique({
      where: { id },
      include: { persons: true },
    });

    if (!task) {
      throw new Error(`Task with ID ${id} not found!`);
    }

    const oldData = {
      ...task,
      assignments: task.persons.map((person) => ({
        personId: person.personId,
        assignedAt: person.assignedAt,
      })),
    };

    await prisma.taskAssignment.deleteMany({
      where: { taskId: id },
    });

    await prisma.task.delete({ where: { id } });

    await auditLogModel.createAuditLog({
      transactionId: `task-${task.id}`,
      tableName: 'Task',
      recordId: task.id,
      operation: 'DELETE',
      oldData,
      changedBy,
    });

    console.log('Task deleted:', task);
    return task;
  });
};

module.exports.deleteTaskAssignment = function deleteTaskAssignment(
  taskId,
  personId,
  changedBy
) {
  return prisma.taskAssignment
    .delete({
      where: {
        // Reference: https://www.prisma.io/docs/orm/prisma-client/special-fields-and-types/working-with-composite-ids-and-constraints
        assignmentId: { taskId: taskId, personId: personId },
      },
    })
    .then((assignment) => {
      console.log('Assignment deleted:', assignment);
      return auditLogModel
        .createAuditLog({
          transactionId: `task-assignment-${taskId}-${personId}`,
          tableName: 'TaskAssignment',
          recordId: taskId,
          operation: 'DELETE_ASSIGNMENT',
          oldData: assignment,
          changedBy,
        })
        .then(() => assignment);
    });
};

module.exports.filterTasks = function filterTasks(data) {
  console.log('Data Collected in Model: ', data);
  //create where statement
  const filters = {};
  //filter by task status
  if (data.status) {
    filters.statusId = parseInt(data.status);
  }
  // filter by assignee name
  if (data.assignee) {
    //filter tasks where it has at least one name
    filters.persons = {
      some: {
        person: {
          name: {
            contains: data.assignee,
            mode: 'insensitive',
          },
        },
      },
    };
  }
  //filter by start date
  if (data.startDate) {
    filters.dateCreated = {
      ...filters.dateCreated,
      gte: new Date(data.startDate),
    };
  }
  //filter by end date
  if (data.endDate) {
    filters.dateCreated = {
      ...filters.dateCreated,
      lte: new Date(data.endDate),
    };
  }
  return prisma.task
    .findMany({
      where: filters,
      include: {
        status: true,
        persons: { include: { person: true } },
        //tharik side of the code
        dependencies: {
          include: {
            dependsOnTask: true,
          },
        },
      },
    })
    .then((tasks) => {
      console.log('Tasks After Filtering: ', tasks);
      return tasks;
    });
};

//this is incomplete
module.exports.updateOverDueTasks = function updateOverDueTasks(id, changedBy) {
  return prisma.task.findUniqueOrThrow({ where: id }).then((task) => {
    const oldData = { ...task };
    return prisma.task
      .update({ where: id, data: { statusId: 5 } })
      .then((task) => {
        console.log('Task Overdue: ', task);
      });
  });
};
