const prisma = require('./prismaClient');

module.exports.getAllPersons = async function getAllPersons() {
  return prisma.person.findMany({
    select: {
      id: true,
      name: true,
      _count: {
        select: { tasks: true },
      },
    },
    orderBy: {
      tasks: { _count: "asc" }, // Sorting by task count (person with least tasks assigned first)
    },
  });
};

module.exports.retrieveByUsername = function retrieveByUsername(email) {
  return prisma.person.findUnique({
    where: {
      email: email,
    },
  });
};

module.exports.getTaskCountsByAssignee = function getTaskCountsByAssignee() {
  return prisma.person.findMany({
    select: {
      id: true,
      name: true,
      _count: {
        select: { tasks: true },
      },
    },
    orderBy: {
      tasks: { _count: "desc" }, // Sorting by task count (most tasks first)
    },
  })
    .then(taskCounts =>
      taskCounts.map(person => ({
        id: person.id,
        name: person.name,
        taskCount: person._count.tasks,
      }))
    );
};