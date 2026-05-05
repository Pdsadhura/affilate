const express = require('express');
const User = require('../models/User');
const { protect, superadmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @desc    Register a new admin
// @route   POST /api/users
// @access  Private/SuperAdmin
router.post('/', protect, superadmin, async (req, res) => {
  const { email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const user = await User.create({
      email,
      password,
      role: 'admin',
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(400).json({ message: 'Invalid admin data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all admins
// @route   GET /api/users
// @access  Private/SuperAdmin
router.get('/', protect, superadmin, async (req, res) => {
  try {
    const users = await User.find({ role: 'admin' }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete admin
// @route   DELETE /api/users/:id
// @access  Private/SuperAdmin
router.delete('/:id', protect, superadmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await User.deleteOne({ _id: user._id });
      // Note: we should probably also delete their products, or keep them? 
      // For now, just delete the user.
      res.json({ message: 'Admin removed' });
    } else {
      res.status(404).json({ message: 'Admin not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
