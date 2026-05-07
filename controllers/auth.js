const { validationResult } = require('express-validator');
const { User, RefreshTokens } = require('../models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { signAccessToken, signRefreshToken } = require('../utils/token-util');

require('dotenv').config();

function handleError(res, error) {
  console.error(error);

  const status = error.status || 500;

  res.status(status).json({
    success: false,
    message: error.message || 'Internal Server Error'
  });
}

exports.refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) return res.sendStatus(401);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const dbToken = await RefreshTokens.findOne({ token });

    if (!dbToken.rows.length) return res.sendStatus(403);

    const user = await User.findOne({ id: payload.id });

    const newAccessToken = signAccessToken(user);
    const decoded = jwt.decode(newAccessToken);

    res.json({
      accessToken: newAccessToken,
      accessTokenExp: decoded.exp
    });
  } catch (error) {
    handleError(res, error);
  }
};

exports.logout = (req, res) => {
  res.cookie('refresh_token', '', { httpOnly: true });
  res.status(200).end();
};

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        msg: 'Validation error',
        errors: errors.array()
      });
    }
    const { username, email, password } = req.body;

    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(409).json({
        status: 'error',
        name: 'email',
        msg: 'This email already exists.'
      });
    }

    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(409).json({
        status: 'error',
        name: 'username',
        msg: 'This User name already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      username,
      email,
      // phonenumber,
      password: hashedPassword
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    const decoded = jwt.decode(accessToken);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true
    });

    res.json({
      accessToken,
      accessTokenExp: decoded.exp,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        msg: 'Validation error',
        name: 'username',
        errors: errors.array()
      });
    }
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(409).json({
        status: 'error',
        msg: 'Invalid credentials',
        name: 'username',
        errors: { msg: 'Invalid credentials' }
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    const decoded = jwt.decode(accessToken);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true
    });

    res.json({
      accessToken,
      accessTokenExp: decoded.exp,
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      error: error.message,
      msg: 'Internal server error.'
    });
  }
};

exports.profile = (req, res) => {
  const { id, username } = req.user;
  res.json({
    id,
    username
  });
};
