const express = require('express');
const auditLogModel = require('../models/auditLog.model');
const router = express.Router();

router.post('/', (req, res) => {
    const { transactionId, tableName, recordId, operation, oldData, newData, changedBy } = req.body;

    auditLogModel.createAuditLog({
        transactionId,
        tableName,
        recordId,
        operation,
        oldData,
        newData,
        changedBy,
    })
        .then(logEntry => res.status(201).json({ message: 'Audit log created successfully', logEntry }))
        .catch(error => {
            console.error('Error creating audit log:', error);
            res.status(500).json({ error: 'Failed to create audit log' });
        });
});

router.get('/', (req, res) => {
    auditLogModel.getAllAuditLogs()
        .then(logs => res.json(logs))
        .catch(error => {
            console.error('Erorr fetching audit logs:', error);
            res.status(500).json({ error: 'Failed to retrieve audit logs ' });
        });
});

module.exports = router;