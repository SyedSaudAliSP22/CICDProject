const prisma = require('./prismaClient');

// Helper function to check for cyclic dependency
async function hasCycle(taskId, dependsOnTaskId, visited = new Set()) {
    if (taskId === dependsOnTaskId) return true; // Direct cycle

    // Get all dependencies of the dependsOnTaskId
    const dependencies = await prisma.taskDependency.findMany({
        where: { taskId: dependsOnTaskId },
        select: { dependsOnTaskId: true },
    });

    for (const dep of dependencies) {
        if (visited.has(dep.dependsOnTaskId)) continue; // Avoid infinite loop
        visited.add(dep.dependsOnTaskId);

        // Recursively check if any ancestor leads back to taskId
        if (await hasCycle(taskId, dep.dependsOnTaskId, visited)) {
            return true;
        }
    }

    return false;
}

// Create a new dependency with cycle check
module.exports.addDependency = async function addDependency(taskId, dependsOnTaskId) {
    if (await hasCycle(taskId, dependsOnTaskId)) {
        throw new Error('Cyclic dependency detected. Cannot add this dependency.');
    }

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

// Update a dependency with cycle check
module.exports.updateDependency = async function updateDependency(dependencyId, newDependsOnTaskId) {
    const dependency = await prisma.taskDependency.findUnique({
        where: { id: dependencyId },
    });

    if (!dependency) {
        throw new Error('Dependency not found.');
    }

    if (await hasCycle(dependency.taskId, newDependsOnTaskId)) {
        throw new Error('Cyclic dependency detected. Cannot update this dependency.');
    }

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
                // eslint-disable-next-line camelcase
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
            return checkDependenciesCompleted.every(dep => dep.dependsOnTask.statusId === COMPLETED_STATUS_ID);
        });
};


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
