const express = require('express');
const { verifyToken, verifyIsAdmin } = require('../middleware/jwtMiddleware');
const {
    getRoleAnalytics,
    getRoleUsagePatterns,
    getSuccessionPaths
} = require('../models/TemporaryRoleRequest.model');

const router = express.Router();

router.use(verifyToken);
router.use(verifyIsAdmin);

router.get('/dashboard', async (req, res) => {
    try {
        const [analytics, successionPaths] = await Promise.all([
            getRoleAnalytics(30),
            getSuccessionPaths()
        ]);

        res.json({
            analytics,
            successionPaths
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/role/:roleId/patterns', async (req, res) => {
    try {
        const patterns = await getRoleUsagePatterns(req.params.roleId);
        res.json(patterns);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router; 