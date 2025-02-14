const express = require('express');
const nodemailer = require('nodemailer');
const { retrieveRoleRequest, checkExistingRoleRequest, createRoleRequest, updateRoleRequest, getActiveTemporaryUsersCount, getUserRequestCount, getRoleMaxUsers } = require('../models/TemporaryRoleRequest.model');
const { getRoleById } = require('../models/Role.model');
const { verifyToken, verifyIsAdmin } = require('../middleware/jwtMiddleware');
const router = express.Router();

const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASSWORD,
    },
});

router.use(verifyToken);

router.get('/', verifyIsAdmin, (req, res) => {
    const { status, requestorName, requestedRoleId } = req.query;

    retrieveRoleRequest(status, requestorName, requestedRoleId)
        .then((roleRequests) => {
            return res.status(200).json({ roleRequests });
        })
        .catch((error) => {
            console.error(error);
            res.status(500).json({ error: error.message });
        });
});

// Constants for request limits
const maxRequestPerMonth = 3;
const requestTimeframeDays = 30;

// eslint-disable-next-line no-unused-vars
router.post('/', async (req, res, next) => {
    // eslint-disable-next-line camelcase
    const { member_id, username, role } = res.locals;
    const { requestedRole, reason } = req.body;

    try {
        // Check if user has an existing pending or approved request for the same role
        const existingRequest = await checkExistingRoleRequest(member_id, requestedRole);

        if (existingRequest) {
            return res.status(400).json({
                error: 'You already have a pending or approved request for this role.'
            });
        }

        // Check if user has exceeded monthly request limit
        const userRequestCount = await getUserRequestCount(member_id, requestTimeframeDays);
        if (userRequestCount >= maxRequestPerMonth) {
            return res.status(429).json({
                error: `You can only make ${maxRequestPerMonth} role requests per ${requestTimeframeDays} days. Please try again later.`
            });
        }

        if (parseInt(requestedRole) === role) {
            return res.status(400).json({ error: 'You cannot request your current role!' });
        }

        const roleData = await getRoleById(requestedRole);
        if (!roleData) {
            return res.status(400).json({ error: 'Role not found!' });
        }

        // Check if role has reached its maximum temporary users
        const activeUsersCount = await getActiveTemporaryUsersCount(requestedRole);
        const maxUsers = await getRoleMaxUsers(requestedRole);

        if (activeUsersCount >= maxUsers) {
            return res.status(429).json({
                error: `This role has reached its maximum number of temporary users (${maxUsers}). Please try again later.`
            });
        }

        await createRoleRequest(member_id, requestedRole, reason);

        // Send email notification
        const adminEmail = 'alice@example.com';
        await transporter.sendMail({
            from: 'no-reply@continuousdebugging.com',
            to: adminEmail,
            subject: `Temporary Role Request - ${username}`,
            html: `
                <p>Dear Admin,</p><br>
                <p>User <strong>${username}</strong> has requested a role.</p>
                <p>Details as shown below:</p>
                <p><strong>Requested Role:</strong> ${roleData.name}</p>
                <p><strong>Reason:</strong> ${reason}</p><br>
                <p>To review request click <a href="http://localhost:3000/admin/TemporaryRoleRequest/temporaryRoleRequest.html">here</a>.</p><br>
                <p>Best regards,</p>
                <p>Continuous Debugging Team</p><br>
                <p>This is a system generated email, please do not reply.</p>
            `,
        });

        res.status(200).json({ message: 'Role request submitted successfully! Admin has been notified!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id/review', verifyIsAdmin, (req, res) => {
    const { id } = req.params;
    const { username, email, status, adminResponse } = req.body;
    // eslint-disable-next-line camelcase
    const { member_id } = res.locals;

    let emailContent = `
        <p>Dear ${username},</p><br>
        <p>Your role request has been <strong>${status}</strong>.</p>
    `;

    if (status === 'REJECTED') {
        emailContent += `<p><strong>Reason:</strong> ${adminResponse}</p>`;
    };

    emailContent += `
        <br>
        <p>Best regards,</p>
        <p>Continuous Debugging Team</p><br>
        <p>This is a system generated email, please do not reply.</p>
    `;

    // eslint-disable-next-line camelcase
    updateRoleRequest(id, status, adminResponse, member_id)
        .then(() => {
            return transporter.sendMail({
                from: 'no-reply@continuousdebugging.com',
                to: email,
                subject: 'Role Request Application Result',
                html: emailContent,
            });
        })
        .then(() => {
            res.status(200).json({ message: `Role request ${status}! User has been notified.` });
        })
        .catch((error) => {
            console.error(error);
            res.status(500).json({ error: error.message });
        });
});

module.exports = router;