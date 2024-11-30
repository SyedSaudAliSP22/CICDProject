const express = require('express');
const { getAllPersons, retrieveByUsername } = require('../models/Person.model');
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
    .then(function (person) {
      if (!person) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
      res.userData.hash = person.password;
      res.userData.email = person.email;
      res.userData.person_id = person.id;
      res.userData.role = person.role;
      next(); // next() to comparePassword
    })
    .catch(function (error) {
      return res.status(500).json({ message: error.message });
    });
}, comparePassword, generateToken, sendToken);

module.exports = router;
