const prisma = require('./prismaClient');

module.exports.getAllPersons = async function getAllPersons() {
  return prisma.person.findMany();
};

module.exports.retrieveByUsername = function retrieveByUsername(email) {
  return prisma.person.findUnique({
    where: {
      email: email,
    },
  });
};
