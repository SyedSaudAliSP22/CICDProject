const bcrypt = require('bcrypt');
const prisma = require('../src/models/prismaClient');
const { voteType } = require('@prisma/client');

const statuses = [
  { text: 'Pending' },
  { text: 'In Progress' },
  { text: 'Completed' },
  { text: 'On Hold' },
  { text: 'OverDue' },
];

const roles = [{ name: 'Admin' }, { name: 'User' }, { name: 'Assigneer' }];

const permissions = [
  { name: 'View Tasks', description: 'Can view tasks' },
  { name: 'Create Tasks', description: 'Can create tasks' },
  { name: 'Edit Tasks', description: 'Can edit tasks' },
  { name: 'Delete Tasks', description: 'Can delete tasks' },
  { name: 'Assign Tasks', description: 'Can assign tasks to users' },
  { name: 'Manage Users', description: 'Can manage user roles' },
  { name: 'Approve Tasks', description: 'Can approve tasks for completion' },
];

// Seed Persons
const persons = [
  {
    email: 'alice@example.com',
    name: 'Alice',
    password: 'password123',
    role: 1,
  }, // Task 1, 3
  { email: 'bob@example.com', name: 'Bob', password: 'password123', role: 2 }, // Task 1
  {
    email: 'carol@example.com',
    name: 'Carol',
    password: 'password123',
    role: 2,
  }, // Task 2
  { email: 'dave@example.com', name: 'Dave', password: 'password123', role: 2 }, // Task 2, 3
  { email: 'eve@example.com', name: 'Eve', password: 'password123', role: 2 },
  {
    email: 'frank@example.com',
    name: 'Frank',
    password: 'password123',
    role: 2,
  },
  {
    email: 'grace@example.com',
    name: 'Grace',
    password: 'password123',
    role: 2,
  },
  {
    email: 'heidi@example.com',
    name: 'Heidi',
    password: 'password123',
    role: 2,
  },
  { email: 'ivan@example.com', name: 'Ivan', password: 'password123', role: 2 },
  { email: 'judy@example.com', name: 'Judy', password: 'password123', role: 2 },
  {
    email: 'mallory@example.com',
    name: 'Mallory',
    password: 'password123',
    role: 2,
  },
  {
    email: 'oscar@example.com',
    name: 'Oscar',
    password: 'password123',
    role: 2,
  },
  {
    email: 'peggy@example.com',
    name: 'Peggy',
    password: 'password123',
    role: 2,
  },
  {
    email: 'trent@example.com',
    name: 'Trent',
    password: 'password123',
    role: 2,
  },
  {
    email: 'victor@example.com',
    name: 'Victor',
    password: 'password123',
    role: 2,
  }, // Task 3
  {
    email: 'walter@example.com',
    name: 'Walter',
    password: 'password123',
    role: 2,
  }, //Task 3
  {
    email: 'xavier@example.com',
    name: 'Xavier',
    password: 'password123',
    role: 2,
  },
  {
    email: 'yvonne@example.com',
    name: 'Yvonne',
    password: 'password123',
    role: 2,
  },
  { email: 'zara@example.com', name: 'Zara', password: 'password123', role: 2 },
  { email: 'leo@example.com', name: 'Leo', password: 'password123', role: 2 },
  {
    email: 'anonymous@example.com',
    name: 'Anonymous',
    password: 'password123',
    role: 2,
  },
  {
    email: 'kyle@example.com',
    name: 'Kyle',
    password: 'password123',
    role: 3,
  },
];

async function main() {
  // Seed Statuses
  const insertedStatuses = [];
  for (const status of statuses) {
    const inserted = await prisma.status.create({
      data: status,
    });
    insertedStatuses.push(inserted);
  }

  await prisma.role.createMany({
    data: roles,
  });

  const insertedRoles = await prisma.role.findMany();

  // Seed Permissions
  await prisma.permission.createMany({
    data: permissions,
  });

  const insertedPermissions = await prisma.permission.findMany();

  for (const permission of insertedPermissions) {
    await prisma.rolePermission.create({
      data: {
        roleId: insertedRoles[0].id,
        permissionId: permission.id,
      },
    });
  }

  // Hash passwords and seed Persons
  const hashedPersons = [];
  for (var i = 0; i < persons.length; i++) {
    const hashedPassword = await bcrypt.hash(persons[i].password, 10);
    hashedPersons.push({ ...persons[i], password: hashedPassword });
  }

  const insertedPersons = [];
  for (const person of hashedPersons) {
    const inserted = await prisma.person.create({
      data: person,
    });
    insertedPersons.push(inserted);
  }

  console.log(insertedPersons, insertedStatuses, insertedRoles);

  const insertedTasks = [];
  for (const task of [
    { name: 'Seed 1', statusId: insertedStatuses[0].id },
    { name: 'Seed 2', statusId: insertedStatuses[1].id },
    {
      name: 'Seed 3',
      statusId: insertedStatuses[0].id,
      dueAt: '2030-12-21T14:33:00.000Z',
    },
    {
      name: 'Seed 4',
      statusId: insertedStatuses[0].id,
      dueAt: '2025-02-21T14:33:00.000Z',
    },
  ]) {
    const inserted = await prisma.task.create({
      data: task,
    });
    insertedTasks.push(inserted);
  }

  await prisma.taskAssignment.createMany({
    data: [
      { personId: insertedPersons[0].id, taskId: insertedTasks[0].id },
      { personId: insertedPersons[1].id, taskId: insertedTasks[0].id },
      { personId: insertedPersons[2].id, taskId: insertedTasks[1].id },
      { personId: insertedPersons[3].id, taskId: insertedTasks[1].id },
      { personId: insertedPersons[1].id, taskId: insertedTasks[2].id },
      { personId: insertedPersons[14].id, taskId: insertedTasks[2].id },
      { personId: insertedPersons[15].id, taskId: insertedTasks[2].id },
    ],
  });

  // Seed comments
  const comments = [
    {
      taskId: 1,
      message: 'test edit comment functionality',
      personId: 2,
      actualPersonId: 2,
    },
    {
      taskId: 1,
      message: 'test delete comment functionality',
      personId: 2,
      actualPersonId: 2,
    },
    {
      taskId: 1,
      message: 'test comment votes functionality',
      personId: 2,
      actualPersonId: 2,
    },
    {
      taskId: 1,
      message: 'test change of thumhs up to thumbs down functionality',
      personId: 2,
      actualPersonId: 2,
    },
    {
      taskId: 1,
      message: 'test change of thumbs up to thumbs down functionality as eve',
      personId: 2,
      actualPersonId: 2,
    },
    {
      taskId: 1,
      message: 'test remove vote functionality',
      personId: 2,
      actualPersonId: 2,
    },
  ];

  const createdComments = [];
  for (const comment of comments) {
    const createdComment = await prisma.comment.create({
      data: comment,
    });
    createdComments.push(createdComment);
  }

  const votes = [
    {
      commentId: createdComments[3].id,
      personId: 2,
      voteType: 'LIKE',
    },
    {
      commentId: createdComments[3].id,
      personId: 5,
      voteType: 'LIKE',
    },
    {
      commentId: createdComments[4].id,
      personId: 5,
      voteType: 'LIKE',
    },
    {
      commentId: createdComments[4].id,
      personId: 2,
      voteType: 'DISLIKE',
    },
    {
      commentId: createdComments[5].id,
      personId: 2,
      voteType: 'DISLIKE',
    },
    {
      commentId: createdComments[5].id,
      personId: 5,
      voteType: 'DISLIKE',
    },
  ];

  for (const vote of votes) {
    await prisma.commentVote.create({
      data: vote,
    });
  }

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
