const express = require('express');
const auditLogModel = require('../models/AuditLog.model');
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

router.post('/undo/:id', (req, res) => {
    const logId = parseInt(req.params.id, 10);

    if (isNaN(logId)) {
        return res.status(400).json({ error: 'Invalid log ID' });
    }

    auditLogModel.undoAuditLog(logId)
        .then((result) => {
            res.json({ message: 'Undo successful', data: result });
        })
        .catch((error) => {
            console.error('Error undoing audit log:', error);
            res.status(500).json({ error: 'Failed to undo action' });
        });
});

router.post('/redo/:id', (req, res) => {
    const logId = parseInt(req.params.id, 10);

    if (isNaN(logId)) {
        return res.status(400).json({ error: 'Invalid log ID' });
    }

    auditLogModel.redoAuditLog(logId) 
        .then((result) => {
            res.json({ message: 'Redo successful', data: result });
        })
        .catch((error) => {
            console.error('Error redoing audit log:', error);
            res.status(500).json({ error: 'Failed to redo action '});
        });
});

router.get('/graph', (req, res) => {
    auditLogModel.getAuditLogGraph()
        .then(graphData => res.json(graphData))
        .catch(error => {
            console.error('Error generating audit log graph:', error);
            res.status(500).json({ error: 'Failed to generate audit log graph' });
        });
});

module.exports = router;