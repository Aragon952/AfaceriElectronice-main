const { User } = require('../database/models');
const express = require('express');
const bcrypt = require('bcrypt');
const { verifyToken, authorizeRoles } = require('../utils/token.js');

const router = express.Router();

/* ===========================
   DEBUGGING LOGS ACTIVATED
   =========================== */

// REGISTER (POST /users)
router.post('/', async (req, res) => {
  console.log('-----------------------------');
  console.log('📥  POST /users CALLED');
  console.log('📌  Raw Request Body:', req.body);

  try {
    const { name, email, password, role } = req.body;
    console.log('📌  Destructured body:', { name, email, password, role });

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    console.log('📌  Existing user:', existingUser ? existingUser.email : 'none');

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists', data: {} });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('📌  Hashed password:', hashedPassword);

    // Values sent to Sequelize
    const payload = {
      name,
      email,
      password: hashedPassword,
      role: role || 'customer'
    };

    console.log('📤  Data sent to User.create:', payload);

    const user = await User.create(payload);
    console.log('📌  Sequelize created user:', user.dataValues);

    const userData = user.toJSON();
    delete userData.password;

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userData
    });

  } catch (error) {
    console.log('❌ ERROR creating user:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating user',
      data: error.message
    });
  }
});

// ------------------------------------------
// RESTUL RUTELOR (fără debugging deocamdată)
// ------------------------------------------

router.get('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
    });

    res.status(200).json({ success: true, message: 'Users retrieved successfully', data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving users', data: error.message });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID', data: {} });
    }

    if (req.userRole !== 'admin' && req.userId !== id) {
      return res.status(403).json({ success: false, message: 'Access forbidden', data: {} });
    }

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', data: {} });
    }

    res.status(200).json({ success: true, message: 'User found', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving user', data: error.message });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'User id is not valid', data: {} });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', data: {} });
    }

    // ❗ doar admin sau utilizatorul însuși poate modifica
    if (req.userRole !== 'admin' && req.userId !== user.id) {
      return res.status(403).json({ success: false, message: 'Not allowed to update this user', data: {} });
    }

    const { name, email, password } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;

    // dacă vine password nou, îl hash-uim
    if (password) {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);
      updateData.password = hashedPassword;
    }

    const updatedUser = await user.update(updateData);

    // nu trimitem parola la client
    delete updatedUser.dataValues.password;

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      data: error.message,
    });
  }
});


router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID', data: {} });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', data: {} });
    }

    await user.destroy();

    res.status(200).json({ success: true, message: 'User successfully deleted', data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting user', data: error.message });
  }
});

module.exports = router;
