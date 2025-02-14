const express = require('express');
const { getPermissionByRoleId } = require('../models/RolePermission.model');
const { verifyToken } = require('../middleware/jwtMiddleware');
const router = express.Router();

router.use(verifyToken);

router.get('/:roleId', (req, res, next) => {
    const { roleId } = req.params;

    getPermissionByRoleId(roleId)
        .then((rolePermissions) => res.status(200).json(rolePermissions))
        .catch(next);
});

module.exports = router;