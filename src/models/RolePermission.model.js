const prisma = require('./prismaClient');

module.exports.getPermissionByRoleId = async function getPermissionByRoleId(roleId) {
    return prisma.rolePermission.findMany({
        where: {
            roleId: parseInt(roleId),
        },
        select: {
            permissionId: true,
        },
    });
};