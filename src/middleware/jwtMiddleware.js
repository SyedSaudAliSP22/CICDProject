const jwt = require('jsonwebtoken');

const secretKey = process.env.JWT_SECRET_KEY;
const tokenDuration = process.env.JWT_EXPIRES_IN;
const tokenAlgorithm = process.env.JWT_ALGORITHM;

// The generateToken function generates a token using the payload and options provided.
module.exports.generateToken = function (req, res, next) {
  const payload = {
    // eslint-disable-next-line camelcase
    person_id: res.locals.person_id,
    username: res.locals.username,
    email: res.locals.email,
    role: res.locals.role,
    timestamp: new Date(),
  };

  const options = {
    algorithm: tokenAlgorithm,
    expiresIn: tokenDuration,
  };

  const callback = (err, token) => {
    if (err) {
      console.error('Error jwt:', err);
      res.status(500).json(err);
    } else {
      res.locals.token = token;
      next();
    }
  };

  // eslint-disable-next-line no-unused-vars
  const token = jwt.sign(payload, secretKey, options, callback);
};

// The sendToken function sends the token to the client.
// eslint-disable-next-line no-unused-vars
module.exports.sendToken = function (req, res, next) {
  res.status(200).json({
    token: res.locals.token,
    username: res.locals.username,
    email: res.locals.email,
    // eslint-disable-next-line camelcase
    person_id: res.locals.person_id,
    role: res.locals.role,
  });
};

// The verifyToken function verifies the token provided in the request header.
module.exports.verifyToken = function (req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // return res.status(401).json({ error: 'No token provided' });
    return res.json({ message: req.headers.host });
  }

  const token = authHeader.substring(7);

  if (!token) {
    // return res.status(401).json({ error: "No token provided" });
    return res.json({ message: req.headers.host });
  }

  const callback = function (err, decoded) {
    if (err) {
      // return res.status(401).json({ error: "Invalid token" });
      return res.json({ message: req.headers.host });
    }

    res.locals.username = decoded.username;
    res.locals.email = decoded.email;
    // eslint-disable-next-line camelcase
    res.locals.member_id = decoded.person_id;
    res.locals.role = decoded.role;
    res.locals.tokenTimestamp = decoded.timestamp;

    next();
  };

  jwt.verify(token, secretKey, callback);
};

// The verifyIsAdmin function checks if the user has the administrator role.
module.exports.verifyIsAdmin = function (req, res, next) {
  const roles = {
    ADMIN: 1,
    USER: 2,
    ASSIGNEER: 3,
  };

  if (res.locals.role !== roles.ADMIN) {
    return res.status(403).json({ error: 'Requires administrator role.' });
  }
  next();
};
