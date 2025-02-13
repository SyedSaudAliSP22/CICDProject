const express = require('express');
const nodemailer = require('nodemailer');
const { retrieveRoleRequest, createRoleRequest, updateRoleRequest } = require('../models/TemporaryRoleRequest.model');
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

router.post('/', (req, res) => {
    // eslint-disable-next-line camelcase
    const { member_id, username, role } = res.locals;
    const { requestedRole, reason } = req.body;

    if (parseInt(requestedRole) === role) {
        res.status(400).json({ error: 'You cannot request your current role!' });
        return;
    };

    getRoleById(requestedRole)
        .then((roleData) => {
            if (!roleData) {
                return res.status(400).json({ error: 'Role not found!' });
            }

            createRoleRequest(member_id, requestedRole, reason)
                .then(() => {
                    const adminEmail = 'alice@example.com';
                    return transporter.sendMail({
                        from: 'no-reply@continuousdebugging.com',
                        to: adminEmail,
                        subject: `Temporary Role Request - ${username}`,
                        html: `
                        <p>Dear Admin,<p><br>
                        <p>User <strong>${username}</strong> has requested a role.</p>
                        <p>Details as shown below:</p>
                        <p><strong>Requested Role:</strong> ${roleData.name}</p>
                        <p><strong>Reason:</strong> ${reason}</p><br>
                        <p>To review request click <a href="http://localhost:3000/admin/TemporaryRoleRequest/temporaryRoleRequest.html">here</a>.</p><br>
                        <p>Best regards,<p>
                        <p>Continuous Debugging</p><br>
                        <p>This is a system generated email, please do not reply.</p>
                    `,
                    });
                })
                .then(() => {
                    res.status(200).json({ message: 'Role request submitted successfully! Admin has been notified!' });
                })
                .catch((error) => {
                    console.error(error);
                    res.status(500).json({ error: error.message });
                });
        });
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
        <p>Continuous Debugging</p><br>
        <p>This is a system generated email, please do not reply.</p>
    `;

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
            res.status(200).json({ message: `Role request ${status}! User notified has been notified.` });
        })
        .catch((error) => {
            console.error(error);
            res.status(500).json({ error: error.message });
        });
});

module.exports = router;