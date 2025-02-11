const prisma = require('./prismaClient');

module.exports.retrieveRoleRequest = async function retrieveRoleRequest(status, requestorName, requestedRoleId) {
    try {
        const filters = {};

        if (status) {
            filters.status = {
                in: status.split(',')
            };
        };

        if (requestorName) {
            filters.requester = {
                name: {
                    contains: requestorName,
                    mode: 'insensitive',
                },
            };
        };

        if (requestedRoleId) {
            filters.roleId = parseInt(requestedRoleId) || undefined;
        };

        const roleRequests = await prisma.temporaryRoleRequest.findMany({
            where: filters,
            orderBy: {
                id: 'asc',
            },
            select: {
                id: true,
                reason: true,
                status: true,
                requestedRole: {
                    select: {
                        name: true,
                    },
                },
                requester: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return roleRequests;
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.createRoleRequest = async function createRoleRequest(userId, requestedRole, reason) {
    try {
        await prisma.temporaryRoleRequest.create({
            data: {
                personId: userId,
                roleId: parseInt(requestedRole),
                reason: reason,
            },
        });
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.updateRoleRequest = async function updateRoleRequest(id, status, adminResponse, approverId) {
    try {
        const now = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(now.getDate() + 3);

        const data = {
            status,
            approverId,
            startDate: now,
            endDate: threeDaysFromNow,
        };

        if (status === 'APPROVED') {
            data.response = null;
        }

        if (status === 'REJECTED') {
            data.response = adminResponse;
            data.startDate = null;
            data.endDate = null;
        };

        await prisma.temporaryRoleRequest.update({
            where: {
                id: parseInt(id),
            },
            data: data,
        });
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.getActiveTemporaryRole = async function getActiveTemporaryRole(userId) {
    try {
        const currentDate = new Date();
        const activeRoleRequest = await prisma.temporaryRoleRequest.findFirst({
            where: {
                personId: userId,
                status: 'APPROVED',
                endDate: {
                    gte: currentDate
                }
            },
            select: {
                roleId:true,
                startDate: true,
                endDate: true,
            }
        });

        return activeRoleRequest;
    } catch (error) {
        throw new Error(error);
    }
};
