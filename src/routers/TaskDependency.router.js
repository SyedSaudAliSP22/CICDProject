const express = require('express');
const router = express.Router();
const {
    addDependency
} = require('../models/TaskDependency.model');

// Add a dependency between two tasks
router.post('/:taskId/dependency', (req, res, next) => {
    const { taskId } = req.params;
    const { dependsOnTaskId } = req.body;

    addDependency(parseInt(taskId), parseInt(dependsOnTaskId))
        .then((dependency) => res.status(201).json(dependency))
        .catch(next);
});

// Get all dependencies for a specific task
router.get('/:taskId/dependencies', (req, res, next) => {
    const { taskId } = req.params;

    getDependencies(parseInt(taskId))
        .then((dependencies) => res.status(200).json(dependencies))
        .catch(next);
});

module.exports = router;