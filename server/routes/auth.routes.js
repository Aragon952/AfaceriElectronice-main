const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../database/models');
const { isValidToken } = require('../utils/token.js');

const router = express.Router();

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({
      where: { email }
    });

    if (!existingUser) {
      return res
        .status(400)
        .json({ success: false, message: 'User not found', data: {} });
    }

    const isValidPassword = await bcrypt.compare(
      password,
      existingUser.password
    );

    if (!isValidPassword) {
      return res
        .status(400)
        .json({ success: false, message: 'Incorrect password', data: {} });
    }

    const token = jwt.sign(
      { id: existingUser.id, role: existingUser.role },
      process.env.TOKEN_SECRET,
      { expiresIn: '1h' }
    );

    // scoatem parola din răspuns
    const userData = existingUser.toJSON();
    delete userData.password;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: userData,
      },
    });
  } catch (error) {
    console.error('Error during login:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Error during login', data: error.message });
  }
});

// POST /auth/check
router.post('/check', async (req, res) => {
  const token = req.body.token;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: 'Token not found',
      data: {}
    });
  }

  const validToken = isValidToken(token);

  if (!validToken) {
    return res.status(400).json({
      success: false,
      message: 'Token not valid',
      data: {}
    });
  }

  res.status(200).json({
    success: true,
    message: 'Token is valid',
    data: {}
  });
});

module.exports = router;
