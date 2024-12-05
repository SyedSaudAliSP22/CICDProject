const prisma = require('./prismaClient');

// Create a new dependency
module.exports.addDependency = function addDependency(taskId, dependsOnTaskId) {
    return prisma.taskDependency
        .create({
            data: {
                taskId,
                dependsOnTaskId,
            },
        })
        .then((dependency) => {
            console.log('Dependency created:', dependency);
            return dependency;
        });
};

// Get dependencies for a specific task
module.exports.getDependencies = function getDependencies(taskId) {
    return prisma.taskDependency
        .findMany({
            where: { taskId },
            include: {
                dependsOnTask: true,
            },
        })
        .then((dependencies) => {
            console.log(`Dependencies for task ID ${taskId}:`, dependencies);
            return dependencies;
        });
};

// Update a dependency
module.exports.updateDependency = function updateDependency(dependencyId, newDependsOnTaskId) {
    return prisma.taskDependency
        .update({
            where: { id: dependencyId },
            data: { dependsOnTaskId: newDependsOnTaskId },
        })
        .then((updatedDependency) => {
            console.log('Dependency updated:', updatedDependency);
            return updatedDependency;
        });
};

// Delete a dependency for a specific task
module.exports.deleteDependency = function deleteDependency(taskId, dependsOnTaskId) {
    return prisma.taskDependency
        .delete({
            where: {
                taskId_dependsOnTaskId: {
                    taskId,
                    dependsOnTaskId,
                },
            },
        })
        .then((deletedDependency) => {
            console.log('Deleted dependency:', deletedDependency);
            return deletedDependency;
        });
};


// Define the Completed Status ID
const COMPLETED_STATUS_ID = 3;

// Check if all dependent tasks are completed
module.exports.checkDependenciesCompleted = function checkDependenciesCompleted(taskId) {
    return prisma.taskDependency
        .findMany({
            where: {
                taskId: taskId, // Get tasks that depend on the given task
            },
            include: {
                dependsOnTask: {
                    select: {
                        statusId: true, // Check status of each dependent task
                    },
                },
            },
        })
        // If any dependent task is not completed, return false
        .then((checkDependenciesCompleted) => {
            return checkDependenciesCompleted.every(dep => dep.dependsOnTask.statusId === COMPLETED_STATUS_ID)
        })
}


module.exports.COMPLETED_STATUS_ID = COMPLETED_STATUS_ID;


// Generate task dependency graph
module.exports.getTaskDependencyGraph = function getTaskDependencyGraph() {
    return prisma.task
        .findMany({
            include: {
                dependencies: {
                    include: {
                        dependsOnTask: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        })
        .then((tasks) => {
            // Transform the raw task data into a structured graph format
            const graph = tasks.map((task) => ({
                // For each task, include the task's id and name
                taskId: task.id,
                taskName: task.name,

                // For each dependency of the task, include the dependent task's id and name
                dependencies: task.dependencies.map((dep) => ({
                    dependsOnTaskId: dep.dependsOnTask.id,
                    dependsOnTaskName: dep.dependsOnTask.name,
                })),
            }));
            return graph;
        });
};
