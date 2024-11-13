const bcrypt = require('bcrypt');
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
  { email: 'alice@example.com', name: 'Alice', password: 'password123', role: 1 }, // Task 1
  { email: 'bob@example.com', name: 'Bob', password: 'password123', role: 2 }, // Task 1
  { email: 'carol@example.com', name: 'Carol', password: 'password123', role: 2 }, // Task 2
  { email: 'dave@example.com', name: 'Dave', password: 'password123', role: 2 }, // Task 2
  { email: 'eve@example.com', name: 'Eve', password: 'password123', role: 2 },
  { email: 'frank@example.com', name: 'Frank', password: 'password123', role: 2 },
  { email: 'grace@example.com', name: 'Grace', password: 'password123', role: 2 },
  { email: 'heidi@example.com', name: 'Heidi', password: 'password123', role: 2 },
  { email: 'ivan@example.com', name: 'Ivan', password: 'password123', role: 2 },
  { email: 'judy@example.com', name: 'Judy', password: 'password123', role: 2 },
  { email: 'mallory@example.com', name: 'Mallory', password: 'password123', role: 2 },
  { email: 'oscar@example.com', name: 'Oscar', password: 'password123', role: 2 },
  { email: 'peggy@example.com', name: 'Peggy', password: 'password123', role: 2 },
  { email: 'trent@example.com', name: 'Trent', password: 'password123', role: 2 },
  { email: 'victor@example.com', name: 'Victor', password: 'password123', role: 2 },
  { email: 'walter@example.com', name: 'Walter', password: 'password123', role: 2 },
  { email: 'xavier@example.com', name: 'Xavier', password: 'password123', role: 2 },
  { email: 'yvonne@example.com', name: 'Yvonne', password: 'password123', role: 2 },
  { email: 'zara@example.com', name: 'Zara', password: 'password123', role: 2 },
  { email: 'leo@example.com', name: 'Leo', password: 'password123', role: 2 },
];

async function main() {
  // Seed Statuses

  const insertedStatuses = await prisma.status.createManyAndReturn({
    data: statuses,
  });

  const insertedRoles = await prisma.role.createMany({
    data: roles,
  });

  // Hash passwords and seed Persons
  const hashedPersons = [];
  for (var i = 0; i < persons.length; i++) {
    const hashedPassword = await bcrypt.hash(persons[i].password, 10);
    hashedPersons.push({ ...persons[i], password: hashedPassword });
  }

  const insertedPersons = await prisma.person.createManyAndReturn({
    data: hashedPersons,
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
