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
    return prisma.auditLog.findUnique({ where: { id: logId }})
    .then((logEntry) => {
        if (!logEntry) {
            throw new Error(`Audit log with ID ${logId} not found.`);
        }

        const { tableName , recordId, operation, oldData } = logEntry;

        if (operation === 'CREATE') {
            return prisma[tableName.toLowerCase()].delete({
                where: { id: recordId },
            });
        } else if (operation === 'DELETE') {
            return prisma[tableName.toLowerCase()].create({
                data: oldData,
            });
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