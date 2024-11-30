const express = require('express');
const { getAllPermissions } = require('../models/Permission.model');
const router = express.Router();

router.get('/', (req, res, next) => {
    getAllPermissions()
        .then((permissions) => res.status(200).json(permissions))
        .catch(next);
});

module.exports = router;