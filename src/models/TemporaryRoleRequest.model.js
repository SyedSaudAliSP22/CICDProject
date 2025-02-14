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

module.exports.checkExistingRoleRequest = async function checkExistingRoleRequest(memberId, requestedRole) {
    try {
        const existingRequest = await prisma.temporaryRoleRequest.findFirst({
            where: {
                personId: memberId,
                roleId: parseInt(requestedRole),
                OR: [
                    {
                        status: 'PENDING',
                        endDate: null  // For pending requests
                    },
                    {
                        status: 'APPROVED',
                        endDate: {
                            gte: new Date()  // For approved requests that haven't expired
                        }
                    }
                ]
            }
        });
        console.log('Query result:', existingRequest);
        return existingRequest;
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    }
};

module.exports.createRoleRequest = async function createRoleRequest(userId, requestedRole, reason) {
    try {
        await prisma.temporaryRoleRequest.create({
            data: {
                personId: parseInt(userId),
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
                personId: parseInt(userId),
                status: 'APPROVED',
                endDate: {
                    gte: currentDate
                }
            },
            select: {
                roleId: true,
                startDate: true,
                endDate: true,
            }
        });

        return activeRoleRequest;
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.getActiveTemporaryUsersCount = async function getActiveTemporaryUsersCount(roleId) {
    try {
        const result = await prisma.$queryRaw`
            SELECT COUNT(DISTINCT "personId") AS count
            FROM "TemporaryRoleRequest"
            WHERE "roleId" = ${parseInt(roleId)}
            AND "status" = 'APPROVED'
            AND "endDate" >= NOW()
        `;

        const count = Number(result[0].count);
        return count;
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.getUserRequestCount = async function getUserRequestCount(userId, timeframeDays = 30) {
    try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - timeframeDays);

        const count = await prisma.temporaryRoleRequest.count({
            where: {
                personId: parseInt(userId),
                createdAt: {
                    gte: startDate
                }
            }
        });
        return count;
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.getRoleMaxUsers = async function getRoleMaxUsers(roleId) {
    try {
        const role = await prisma.role.findUnique({
            where: {
                id: parseInt(roleId)
            },
            select: {
                maxTemporaryUsers: true
            }
        });

        if (role) {
            return role.maxTemporaryUsers;
        } else {
            return 5;
        }
    } catch (error) {
        throw new Error(error);
    };
};

module.exports.getRoleAnalytics = async function getRoleAnalytics(timeframe = 30) {
    try {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - timeframe);

        // Query role analytics with role names
        const analytics = await prisma.temporaryRoleRequest.groupBy({
            by: ['roleId', 'status'],
            where: {
                createdAt: {
                    gte: startDate
                }
            },
            _count: {
                id: true // Count the number of requests for each role and status
            }
        });

        // Fetch the role names for each roleId
        const roleIds = analytics.map(item => item.roleId);
        const roles = await prisma.role.findMany({
            where: {
                id: { in: roleIds }
            },
            select: {
                id: true,
                name: true
            }
        });

        // Map the role names to the analytics data
        const analyticsWithRoleNames = analytics.map(item => {
            const role = roles.find(role => role.id === item.roleId);
            return {
                ...item,
                roleName: role ? role.name : 'Unknown Role'
            };
        });

        // Calculate the average time difference manually (if needed)
        // eslint-disable-next-line prefer-const
        for (let item of analyticsWithRoleNames) {
            const roleRequests = await prisma.temporaryRoleRequest.findMany({
                where: {
                    roleId: item.roleId,
                    status: item.status,
                    createdAt: {
                        gte: startDate
                    }
                }
            });

            const totalTimeDifference = roleRequests.reduce((acc, request) => {
                const startDate = request.startDate || request.createdAt;
                const timeDiff = (new Date(request.createdAt) - new Date(startDate)) / 3600000; // Difference in hours
                return acc + timeDiff;
            }, 0);

            item._avgTimeDiff = totalTimeDifference / item._count.id; // Calculate average time difference
        }

        return analyticsWithRoleNames;
    } catch (error) {
        console.error('Error fetching role analytics:', error); // Log the error
        throw new Error(error);
    }
};

module.exports.getRoleUsagePatterns = async function getRoleUsagePatterns(roleId) {
    try {
        // Get usage patterns by time of day and day of week
        const patterns = await prisma.$queryRaw`
            SELECT
                EXTRACT(DOW FROM "createdAt") as day_of_week,
                EXTRACT(HOUR FROM "createdAt") as hour_of_day,
                COUNT(*) as request_count
            FROM "TemporaryRoleRequest"
            WHERE "roleId" = ${roleId}
            GROUP BY day_of_week, hour_of_day
            ORDER BY request_count DESC
        `;
        return patterns;
    } catch (error) {
        throw new Error(error);
    }
};

module.exports.getSuccessionPaths = async function getSuccessionPaths() {
    try {
        const paths = await prisma.$queryRaw`
            WITH RolePaths AS (
                SELECT 
                    p.role as from_role,
                    tr."roleId" as to_role,
                    COUNT(DISTINCT tr."personId")::integer as transition_count,
                    ARRAY_AGG(p.name) as person_names,
                    ARRAY_AGG(tr."startDate") as start_dates,
                    ARRAY_AGG(tr."endDate") as end_dates,
                    ARRAY_AGG(EXTRACT(DAY FROM (tr."endDate" - tr."startDate"))::integer) as durations
                FROM "TemporaryRoleRequest" tr
                JOIN "Person" p ON tr."personId" = p.id
                WHERE tr.status = 'APPROVED'
                GROUP BY p.role, tr."roleId"
            )
            SELECT 
                r1.name as from_role_name,
                COALESCE(r2.name, 'Unknown Role') as to_role_name,
                rp.transition_count,
                rp.person_names,
                rp.start_dates,
                rp.end_dates,
                rp.durations
            FROM RolePaths rp
            JOIN "Role" r1 ON r1.id = rp.from_role
            LEFT JOIN "Role" r2 ON r2.id = rp.to_role
            ORDER BY rp.transition_count DESC, to_role_name
        `;

        return paths.map(path => ({
            ...path,
            // eslint-disable-next-line camelcase
            transition_count: Number(path.transition_count),
            // eslint-disable-next-line camelcase
            person_names: path.person_names,
            // eslint-disable-next-line camelcase
            start_dates: path.start_dates.map(date => new Date(date).toISOString()),
            // eslint-disable-next-line camelcase
            end_dates: path.end_dates.map(date => new Date(date).toISOString()),
            durations: path.durations.map(d => Number(d))
        }));
    } catch (error) {
        console.error('Error in getSuccessionPaths:', error);
        throw new Error(error);
    }
};
