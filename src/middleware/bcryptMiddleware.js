const bcrypt = require("bcrypt");

// The comparePassword function compares the password in the request body with the hash in res.locals.hash
module.exports.comparePassword = function (req, res, next) {
    // Check password
    const callback = (err, isMatch) => {
        if (err) {
            console.error("Error bcrypt:", err);
            res.status(500).json(err);
        } else if (isMatch) {
            next();
        } else {
            res.status(401).json({
                message: "Incorrect password! Please try again.",
            });
        }
    };

    bcrypt.compare(req.body.password, res.locals.hash, callback);
};
