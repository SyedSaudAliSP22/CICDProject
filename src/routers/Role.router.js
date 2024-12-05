const express = require('express');
const { getAllRoles, createNewRole, updateRoleByRoleId } = require('../models/Role.model');
const { verifyToken, verifyIsAdmin } = require('../middleware/jwtMiddleware');
const router = express.Router();

router.use(verifyToken);

router.get('/', (req, res, next) => {
    getAllRoles()
        .then((roles) => res.status(200).json(roles))
        .catch(next);
});


router.post('/', verifyIsAdmin, (req, res, next) => {
    const { roleName, permissions } = req.body;

    createNewRole(roleName, permissions)
        .then(() => {
            res.status(201).json({ message: 'Role successfully created!' });
        })
        .catch((error) => {
            console.error(error);
            return res.status(500).json({ error: error.message })
        })
});

router.put('/:roleId', verifyIsAdmin, (req, res, next) => {
    const { roleId } = req.params;
    const { newPermissions } = req.body;

    updateRoleByRoleId(roleId, newPermissions)
        .then(() => {
            res.status(200).json({ message: 'Role successfully updated!' });
        })
        .catch((error) => {
            console.error(error);
            return res.status(500).json({ error: error.message });
        })
});

module.exports = router;