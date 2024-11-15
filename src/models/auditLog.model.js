const prisma = require('./prismaClient');

module.exports.createAuditLog = function createAuditLog(logData) {
    console.log("Creating audit log entry:", logData);  // Log to confirm the function is called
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