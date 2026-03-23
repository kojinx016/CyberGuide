const express = require('express');
const User = require('../models/User');
const Admin = require('../models/Admin');
const {
  generateUserToken,
  generateAdminToken,
  verifyUserToken,
  verifyAdminToken
} = require('../middleware/authMiddleware');

const router = express.Router();

// ==================== USER AUTHENTICATION ====================

// User Register
router.post('/user/register', async (req, res) => {
  try {
    const { username, email, password, fullName, phoneNumber } = req.body;

    // Validation
    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Email or username already exists' });
    }

    // Create new user
    const newUser = new User({
      username,
      email,
      password,
      fullName,
      phoneNumber,
      role: 'user'
    });

    await newUser.save();

    // Generate token
    const token = generateUserToken(newUser);

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser.getProfile(),
      token
    });
  } catch (error) {
    console.error('User registration error:', error);
    res.status(500).json({ error: error.message });
  }
});

// User Login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateUserToken(user);

    res.json({
      message: 'Login successful',
      user: user.getProfile(),
      token
    });
  } catch (error) {
    console.error('User login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get User Profile
router.get('/user/profile', verifyUserToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.getProfile());
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update User Profile
router.put('/user/profile', verifyUserToken, async (req, res) => {
  try {
    const { fullName, phoneNumber, address, city, state, zipCode, country } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        fullName,
        phoneNumber,
        address,
        city,
        state,
        zipCode,
        country,
        updatedAt: new Date()
      },
      { new: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user: user.getProfile()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Change User Password
router.post('/user/change-password', verifyUserToken, async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All password fields are required' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    const user = await User.findById(req.user.id);
    const isPasswordValid = await user.comparePassword(oldPassword);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Old password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: error.message });
  }
});

// User Logout (optional - mainly for frontend cleanup)
router.post('/user/logout', verifyUserToken, async (req, res) => {
  try {
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ADMIN AUTHENTICATION ====================

// Admin Register (Super Admin only)
router.post('/admin/register', async (req, res) => {
  try {
    const { username, email, password, fullName, phoneNumber, adminLevel, department } = req.body;

    // Validation
    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      $or: [{ email }, { username }]
    });

    if (existingAdmin) {
      return res.status(409).json({ error: 'Email or username already exists' });
    }

    // Create new admin
    const newAdmin = new Admin({
      username,
      email,
      password,
      fullName,
      phoneNumber,
      adminLevel: adminLevel || 'admin',
      department,
      role: 'admin'
    });

    await newAdmin.save();

    // Generate token
    const token = generateAdminToken(newAdmin);

    res.status(201).json({
      message: 'Admin registered successfully',
      admin: newAdmin.getProfile(),
      token
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update last login and log activity
    admin.lastLogin = new Date();
    admin.activityLog.push({
      action: 'LOGIN',
      description: 'Admin logged in'
    });
    await admin.save();

    // Generate token
    const token = generateAdminToken(admin);

    res.json({
      message: 'Admin login successful',
      admin: admin.getProfile(),
      token
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Admin Profile
router.get('/admin/profile', verifyAdminToken, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);

    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json(admin.getProfile());
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update Admin Profile
router.put('/admin/profile', verifyAdminToken, async (req, res) => {
  try {
    const { fullName, phoneNumber, department } = req.body;

    const admin = await Admin.findByIdAndUpdate(
      req.admin.id,
      {
        fullName,
        phoneNumber,
        department,
        updatedAt: new Date()
      },
      { new: true }
    );

    res.json({
      message: 'Admin profile updated successfully',
      admin: admin.getProfile()
    });
  } catch (error) {
    console.error('Update admin profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Admin Logout
router.post('/admin/logout', verifyAdminToken, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    admin.activityLog.push({
      action: 'LOGOUT',
      description: 'Admin logged out'
    });
    await admin.save();

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Users (Admin Only)
router.get('/admin/users', verifyAdminToken, async (req, res) => {
  try {
    const users = await User.find({}, '-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
