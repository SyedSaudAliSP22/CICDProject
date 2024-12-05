const { error } = require('console');
const prisma = require('./prismaClient');

module.exports.getAllRoles = async function getAllRoles() {
    return prisma.role.findMany();
};

module.exports.getRoleById = async function getRoleById(roleId) {
    return prisma.role.findUnique({
        where: {
            id: parseInt(roleId),
        },
    })
        .then((role) => {
            return role;
        })
        .catch((error) => {
            throw new Error(error);
        })
}

module.exports.createNewRole = async function createNewRole(roleName, permissions) {
    try {
        await prisma.$transaction(async (tx) => {
            const existingRole = await tx.role.findUnique({
                where: {
                    name: roleName,
                },
            });

            if (existingRole) {
                throw new Error(`Role with name ${roleName} already exists!`);
            }

            const role = await tx.role.create({
                data: {
                    name: roleName,
                },
            });

            const permissionWithRoleId = permissions.map(permissionId => ({
                roleId: role.id,
                permissionId: parseInt(permissionId),
            }));

            await tx.rolePermission.createMany({
                data: permissionWithRoleId
            });
        });

        console.log('Role created successfully!');
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.updateRoleByRoleId = async function updateRoleByRoleId(roleId, newPermissions) {
    try {
        await prisma.$transaction(async (tx) => {
            const role = await tx.role.findUnique({
                where: {
                    id: parseInt(roleId),
                },
            })

            if (!role) {
                throw new Error('Role not found!');
            }

            const existingRolePermissions = await tx.rolePermission.findMany({
                where: {
                    roleId: parseInt(roleId),
                },
                select: {
                    permissionId: true,
                },
            });

            const existingRolePermissionIds = existingRolePermissions.map(p => p.permissionId);

            const permissionsToAdd = newPermissions.map(p => parseInt(p)).filter(p => !existingRolePermissionIds.includes(p));
            const permissionsToDelete = existingRolePermissionIds.filter(p => !newPermissions.map(np => parseInt(np)).includes(p));

            if (permissionsToDelete.length > 0) {
                await tx.rolePermission.deleteMany({
                    where: {
                        roleId: parseInt(roleId),
                        permissionId: {
                            in: permissionsToDelete
                        },
                    },
                });
            };

            if (permissionsToAdd.length > 0) {
                const permissionWithRoleId = permissionsToAdd.map(permissionId => ({
                    roleId: parseInt(roleId),
                    permissionId: parseInt(permissionId),
                }));

                await tx.rolePermission.createMany({
                    data: permissionWithRoleId,
                });
            };
        });

        console.log('Role updated successfully!');
    } catch (error) {
        throw new Error(error);
    };
};