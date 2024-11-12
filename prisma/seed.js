const prisma = require('../src/models/prismaClient');

const statuses = [
  { text: 'Pending' },
  { text: 'In Progress' },
  { text: 'Completed' },
  { text: 'On Hold' },
];

const roles = [
  { name: 'Admin' },
  { name: 'User' },
];

// Seed Persons
const persons = [
  { email: 'alice@example.com', name: 'Alice', roleId: 1 }, // Task 1
  { email: 'bob@example.com', name: 'Bob', roleId: 2 }, // Task 1
  { email: 'carol@example.com', name: 'Carol', roleId: 2 }, // Task 2
  { email: 'dave@example.com', name: 'Dave', roleId: 2 }, // Task 2
  { email: 'eve@example.com', name: 'Eve', roleId: 2 },
  { email: 'frank@example.com', name: 'Frank', roleId: 2 },
  { email: 'grace@example.com', name: 'Grace', roleId: 2 },
  { email: 'heidi@example.com', name: 'Heidi', roleId: 2 },
  { email: 'ivan@example.com', name: 'Ivan', roleId: 2 },
  { email: 'judy@example.com', name: 'Judy', roleId: 2 },
  { email: 'mallory@example.com', name: 'Mallory', roleId: 2 },
  { email: 'oscar@example.com', name: 'Oscar', roleId: 2 },
  { email: 'peggy@example.com', name: 'Peggy', roleId: 2 },
  { email: 'trent@example.com', name: 'Trent', roleId: 2 },
  { email: 'victor@example.com', name: 'Victor', roleId: 2 },
  { email: 'walter@example.com', name: 'Walter', roleId: 2 },
  { email: 'xavier@example.com', name: 'Xavier', roleId: 2 },
  { email: 'yvonne@example.com', name: 'Yvonne', roleId: 2 },
  { email: 'zara@example.com', name: 'Zara', roleId: 2 },
  { email: 'leo@example.com', name: 'Leo', roleId: 2 },
];

async function main() {
  // Seed Statuses

  const insertedStatuses = await prisma.status.createManyAndReturn({
    data: statuses,
  });

  const insertedRoles = await prisma.role.createMany({
    data: roles,
  });

  const insertedPersons = await prisma.person.createManyAndReturn({
    data: persons,
  });

  console.log(insertedPersons, insertedStatuses, insertedRoles);

  const insertedTasks = await prisma.task.createManyAndReturn({
    data: [
      { name: 'Seed 1', statusId: insertedStatuses[0].id },
      { name: 'Seed 2', statusId: insertedStatuses[1].id },
    ],
  });

  await prisma.taskAssignment.createMany({
    data: [
      { personId: insertedPersons[0].id, taskId: insertedTasks[0].id },
      { personId: insertedPersons[1].id, taskId: insertedTasks[0].id },
      { personId: insertedPersons[2].id, taskId: insertedTasks[1].id },
      { personId: insertedPersons[3].id, taskId: insertedTasks[1].id },
    ],
  });

  console.log('Seed data inserted successfully');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
