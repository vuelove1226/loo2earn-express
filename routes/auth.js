const { Router } = require('express');
const { body } = require('express-validator');

const {
  // refreshToken,
  register,
  login,
  logout,
  profile
} = require('../controllers/auth');
const authenticate = require('../middlewares/auth');

const router = Router();

const validateRegister = [
  body('username')
    .isLength({ min: 2 })
    .notEmpty()
    .withMessage('Oops! Name is required.')
    .trim()
    .escape(),
  body('email')
    .isEmail()
    .notEmpty()
    .withMessage('Oops! Email is required.')
    .trim()
    .escape(),
  // body('phonenumber').isMobilePhone().withMessage('Oops! Phone is required.').trim().escape(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Oops! Password must be at least 6 characters long.')
    .trim()
    .escape()
];

const validateLogin = [
  body('username')
    .isLength({ min: 2 })
    .notEmpty()
    .withMessage('Oops! Username is required.')
    .trim()
    .escape(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Oops! Password must be at least 6 characters long.')
    .trim()
    .escape()
];

// router.get('/refresh-token', refreshToken);
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/profile', authenticate, profile);

module.exports = router;
