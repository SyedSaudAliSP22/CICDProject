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
