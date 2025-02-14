const express = require('express');
const { getAllPersons, retrieveByUsername, getTaskCountsByAssignee } = require('../models/Person.model');
const { getActiveTemporaryRole } = require('../models/TemporaryRoleRequest.model');
const { comparePassword } = require('../middleware/bcryptMiddleware');
const { generateToken, sendToken } = require('../middleware/jwtMiddleware');
const router = express.Router();

router.get('/', (req, res, next) => {
  getAllPersons()
    .then((persons) => res.status(200).json(persons))
    .catch(next);
});

router.post('/login', (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  retrieveByUsername(email)
    .then((person) => {
      if (!person) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      res.locals.hash = person.password;
      res.locals.username = person.name;
      res.locals.email = person.email;
      // eslint-disable-next-line camelcase
      res.locals.person_id = person.id;
      res.locals.role = person.role;

      // Check for an active temporary role
      return getActiveTemporaryRole(person.id);
    })
    .then((activeTempRole) => {
      if (activeTempRole) {
        res.locals.role = activeTempRole.roleId;
        res.locals.roleStartDate = activeTempRole.startDate;
        res.locals.roleEndDate = activeTempRole.endDate;
      }
      next();
    })
    .catch((error) => {
      return res.status(500).json({ message: error.message });
    });
}, comparePassword, generateToken, sendToken);

router.get("/task-counts", (req, res) => {
  getTaskCountsByAssignee()
    .then(taskCounts => {
      console.log("API Response:", taskCounts); // Debugging
      res.json(taskCounts);
    })
    .catch(error => {
      console.error("Error fetching task counts:", error);
      res.status(500).json({ error: "Internal server error" });
    });
});

module.exports = router;
