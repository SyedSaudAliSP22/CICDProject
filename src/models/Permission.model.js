const prisma = require('./prismaClient');

module.exports.getAllPermissions = async function getAllPermissions() {
    return prisma.permission.findMany();
};