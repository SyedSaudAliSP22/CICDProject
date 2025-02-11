const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/jwtMiddleware');
const {
    addDependency,
    getDependencies,
    updateDependency,
    deleteDependency,
    getTaskDependencyGraph
} = require('../models/TaskDependency.model');

// Add a dependency for a specific task
router.post('/:taskId/dependency', verifyToken, (req, res, next) => {
    const { taskId } = req.params;
    const { dependsOnTaskId } = req.body;

    addDependency(parseInt(taskId), parseInt(dependsOnTaskId))
        .then((dependency) => res.status(201).json(dependency))
        .catch((error) => {
            console.error('Error creating dependency:', error);
            res.status(500).json({ error: 'Internal server error.' });
        });
});

// Get all dependencies for a specific task
router.get('/:taskId/dependencies', verifyToken, (req, res, next) => {
    const { taskId } = req.params;

    getDependencies(parseInt(taskId))
        .then((dependencies) => res.status(200).json(dependencies))
        .catch((error) => {
            console.error('Error retrieving dependency:', error);
            res.status(500).json({ error: 'Internal server error.' });
        });
});

// Update a dependency for a specific task
router.put('/:dependencyId', verifyToken, (req, res, next) => {
    const { dependencyId } = req.params;
    const { newDependsOnTaskId } = req.body;

    updateDependency(parseInt(dependencyId), parseInt(newDependsOnTaskId))
        .then((updatedDependency) => res.status(200).json(updatedDependency))
        .catch((error) => {
            console.error('Error updating dependency:', error);
            res.status(500).json({ error: 'Internal server error.' });
        });
});

// Delete a dependency for a specific task
router.delete('/:taskId/dependency/:dependsOnTaskId', verifyToken, (req, res, next) => {
    const { taskId, dependsOnTaskId } = req.params;

    deleteDependency(parseInt(taskId), parseInt(dependsOnTaskId))
        .then((deletedDependency) => res.status(200).json(deletedDependency))
        .catch((error) => {
            console.error('Error deleting dependency:', error);
            res.status(500).json({ error: 'Internal server error.' });
        });
});

// Generate task dependency graph
router.get("/graph", (req, res, next) => {
    getTaskDependencyGraph()
        .then((graph) => res.status(200).json(graph))
        .catch(next); // Error handling
});

module.exports = router;