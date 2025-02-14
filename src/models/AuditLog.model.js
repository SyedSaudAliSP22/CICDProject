const prisma = require('./prismaClient');

module.exports.createAuditLog = function createAuditLog(logData) {
    return prisma.auditLog.create({ data: logData }).then((logEntry) => {
        console.log('Audit Log create:', logEntry);
        return logEntry;
    });
};

module.exports.getAllAuditLogs = function getAllAuditLogs() {
    return prisma.auditLog.findMany({ orderBy: { changedAt: 'desc' } }).then((logs) => {
        console.log('All audit logs:', logs);
        return logs;
    });
};

module.exports.undoAuditLog = function undoAuditLog(logId) {
    return prisma.auditLog.findUnique({ where: { id: logId } })
        .then((logEntry) => {
            if (!logEntry) {
                throw new Error(`Audit log with ID ${logId} not found.`);
            }

            const { tableName, recordId, operation, oldData, newData } = logEntry;

            const assignmentData = oldData || newData;

            if (!assignmentData) {
                throw new Error(`No data available for undoing CREATE_ASSIGNEE operation.`);
            }


            if (operation === 'CREATE') {
                if (tableName === 'Task') {
                    return prisma.task.delete({
                        where: { id: recordId },
                    });
                }
            } else if (operation === 'CREATE_ASSIGNEE') {
                const taskId = assignmentData.taskId;
                const personId = assignmentData.personId;

                if (!taskId || !personId) {
                    throw new Error(`taskId or personId is missing in oldData or newData for CREATE_ASSIGNEE operation.`);
                  }

                return prisma.taskAssignment.deleteMany({
                    where: {
                        taskId: assignmentData.taskId,
                        personId: assignmentData.personId,
                    },
                });
            } else if (operation === 'DELETE') {
                const { assignments, ...taskData } = oldData;
            
                return prisma.task
                    .findUnique({ where: { id: taskData.id } }) 
                    .then((existingTask) => {
                        if (existingTask) {
                            throw new Error("Task already exists, cannot redo create.");
                        }
                        return prisma.task.create({
                            data: {
                                ...taskData,
                                persons: {
                                    create: assignments.map((assignment) => ({
                                        personId: assignment.personId,
                                        assignedAt: assignment.assignedAt,
                                    })),
                                },
                            },
                        });
                    })
                    .then((task) => task);
            } else if (operation === 'UPDATE') {
                return prisma[tableName.toLowerCase()].update({
                    where: { id: recordId },
                    data: oldData,
                });
            } else if (operation === 'DELETE_ASSIGNMENT') {
                const { taskId, personId, assignedAt } = oldData;

                return prisma.taskAssignment.create({
                    data: {
                        taskId: taskId,
                        personId: personId,
                        assignedAt: assignedAt,
                    },
                });
            } else {
                throw new Error(`Unsupported operation '${operation}' for undo.`);
            }
        });
};

module.exports.redoAuditLog = function redoAuditLog(logId) {
    return prisma.auditLog.findUnique({ where: { id: logId } })
        .then((logEntry) => {
            if (!logEntry) {
                throw new Error(`Audit log with ID ${logId} not found.`);
            }

            const { tableName, recordId, operation, newData, oldData } = logEntry;

            if (operation === 'CREATE') {
                if (tableName === 'Task') {
                    return prisma.task.create({
                        data: {
                            id: recordId,
                            name: newData.name,
                            statusId: newData.statusId,
                            dateCreated: newData.dateCreated,
                            persons: {
                                create: newData.assignments.map((assignment) => ({
                                    personId: assignment.personId,
                                    assignedAt: assignment.assignedAt,
                                })),
                            },
                        },
                    }).then((task) => {
                        return task;
                    });
                }
            } else if (operation === 'CREATE_ASSIGNEE') {
                return prisma.taskAssignment.create({
                    data: newData,
                });
            } else if (operation === 'DELETE') {
                return prisma[tableName.toLowerCase()].delete({
                    where: { id: recordId },
                });
            } else if (operation === 'UPDATE') {
                return prisma[tableName.toLowerCase()].update({
                    where: { id: recordId },
                    data: newData,
                });
            } else if (operation === 'DELETE_ASSIGNMENT') {
                return prisma.taskAssignment.deleteMany({
                    where: {
                        taskId: oldData.taskId,
                        personId: oldData.personId,
                    },
                });
            } else {
                throw new Error(`Unsupported operation '${operation}' for redo.`);
            }
        });
};

module.exports.getAuditLogGraph = function getAuditLogGraph() {
    return prisma.auditLog
        .findMany({
            select: {
                id: true,
                operation: true,
                changedAt: true,
            },
            orderBy: {
                changedAt: 'asc',
            },
        })
        .then((logs) => {
            // Aggregate logs by day (or another time unit)
            const groupedLogs = logs.reduce((acc, log) => {
                const date = log.changedAt.toISOString().split('T')[0]; // Extract YYYY-MM-DD

                if (!acc[date]) {
                    acc[date] = { date, count: 0 };
                }
                acc[date].count++;

                return acc;
            }, {});

            // Convert to an array format for D3.js
            return Object.values(groupedLogs);
        });
};