const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_SECRET_KEY;
const REFRESH_SECRET = process.env.JWT_REFRESH_KEY;

exports.signAccessToken = (user) =>
  jwt.sign({ id: user.id, username: user.username }, ACCESS_SECRET, {
    expiresIn: process.env.JWT_EXPIRATION_TIME
  });

exports.signRefreshToken = (user) =>
  jwt.sign({ id: user.id }, REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION
  });
