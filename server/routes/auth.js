const crypto = require('crypto');
const express = require('express');
const User = require('../models/User');
const {
  generateUserToken,
  generateAdminToken,
  verifyUserToken,
  verifyAdminToken
} = require('../middleware/authMiddleware');
const { sendPasswordResetEmail, hasSmtpConfig } = require('../utils/passwordResetEmail');

const router = express.Router();
const passwordResetTtlMinutes = Number(process.env.PASSWORD_RESET_TTL_MINUTES || 60);

const buildPasswordResetUrl = (req, token) => {
  const baseUrl = (process.env.FRONTEND_URL || req.get('origin') || 'http://localhost:5173').replace(/\/$/, '');
  return `${baseUrl}/reset-password?token=${token}`;
};

const shouldExposeResetUrl = () => {
  return process.env.NODE_ENV !== 'production' || process.env.EXPOSE_RESET_LINK === 'true';
};

const getGoogleClientId = () => String(process.env.GOOGLE_CLIENT_ID || '').trim();
const hasGoogleClientId = () => getGoogleClientId().length > 0;

const STATIC_ADMINS = [
  {
    _id: 'static-admin-jithu',
    username: 'jithu',
    email: 'jithu@cyberguide.local',
    password: 'glacier416',
    fullName: 'Jithu',
    role: 'admin',
    adminLevel: 'admin',
    department: 'Administration',
    permissions: ['view_reports', 'manage_incidents', 'view_users'],
    phoneNumber: '',
    isActive: true,
    accountCreatedAt: '2026-03-25T00:00:00.000Z',
  },
  {
    _id: 'static-admin-adm',
    username: 'adm',
    email: 'adm@cyberguide.local',
    password: '12345',
    fullName: 'ADM',
    role: 'admin',
    adminLevel: 'admin',
    department: 'Administration',
    permissions: ['view_reports', 'manage_incidents', 'view_users'],
    phoneNumber: '',
    isActive: true,
    accountCreatedAt: '2026-03-25T00:00:00.000Z',
  }
];

const getAdminProfile = (admin) => ({
  _id: admin._id,
  username: admin.username,
  email: admin.email,
  fullName: admin.fullName,
  phoneNumber: admin.phoneNumber,
  role: admin.role,
  adminLevel: admin.adminLevel,
  isActive: admin.isActive,
  accountCreatedAt: admin.accountCreatedAt,
  department: admin.department,
  permissions: admin.permissions,
  lastLogin: admin.lastLogin,
});

const findStaticAdminById = (adminId) => STATIC_ADMINS.find((admin) => admin.username === String(adminId || '').trim().toLowerCase());
const findStaticAdminByTokenId = (id) => STATIC_ADMINS.find((admin) => admin._id === id);

// ==================== USER AUTHENTICATION ====================

router.get('/options', (req, res) => {
  res.json({
    localPassword: true,
    googleOAuth: hasGoogleClientId(),
    googleClientId: hasGoogleClientId() ? getGoogleClientId() : null,
  });
});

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

router.post('/user/forgot-password', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const message = 'If an account with that email exists, a password reset link has been sent.';

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({ message });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedResetToken;
    user.resetPasswordExpiresAt = new Date(Date.now() + passwordResetTtlMinutes * 60 * 1000);
    await user.save();

    const resetUrl = buildPasswordResetUrl(req, resetToken);
    let emailSent = false;

    try {
      emailSent = await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetUrl,
        expiresInMinutes: passwordResetTtlMinutes,
      });
    } catch (error) {
      console.error('Password reset email error:', error);
    }

    if (emailSent) {
      return res.json({ message, delivery: 'email' });
    }

    console.warn(`Password reset email not sent for ${user.email}. Configure SMTP to enable email delivery.`);

    if (shouldExposeResetUrl()) {
      return res.json({
        message,
        delivery: 'preview',
        resetUrl,
      });
    }

    return res.json({ message });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/user/reset-password', async (req, res) => {
  try {
    const token = String(req.body?.token || '').trim();
    const password = String(req.body?.password || '');
    const confirmPassword = String(req.body?.confirmPassword || '');

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Token, password, and confirmation are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    const hashedResetToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedResetToken,
      resetPasswordExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ error: 'This password reset link is invalid or has expired' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Password reset successful. You can now sign in.' });
  } catch (error) {
    console.error('Reset password error:', error);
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
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;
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
  return res.status(403).json({ error: 'Creating new admin accounts is disabled' });
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { adminId, password } = req.body;

    if (!adminId || !password) {
      return res.status(400).json({ error: 'Admin ID and password are required' });
    }

    const admin = findStaticAdminById(adminId);

    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin ID or password' });
    }

    if (admin.password !== password) {
      return res.status(401).json({ error: 'Invalid admin ID or password' });
    }

    admin.lastLogin = new Date();

    const token = generateAdminToken(admin);

    res.json({
      message: 'Admin login successful',
      admin: getAdminProfile(admin),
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
    const admin = findStaticAdminByTokenId(req.admin.id);

    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json(getAdminProfile(admin));
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update Admin Profile
router.put('/admin/profile', verifyAdminToken, async (req, res) => {
  return res.status(403).json({ error: 'Static admin profiles cannot be edited' });
});

// Admin Logout
router.post('/admin/logout', verifyAdminToken, async (req, res) => {
  res.json({ message: 'Logged out successfully' });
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

// ==================== GOOGLE OAUTH ====================

// Google OAuth Login
router.post('/google/login', async (req, res) => {
  try {
    const { googleId, email, fullName, profilePhoto } = req.body;
    const normalizedGoogleId = String(googleId || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedFullName = String(fullName || '').trim() || normalizedEmail.split('@')[0] || 'Google User';

    if (!normalizedGoogleId || !normalizedEmail) {
      return res.status(400).json({ error: 'Google ID and email are required' });
    }

    // Try to find user by Google ID
    let user = await User.findOne({ googleId: normalizedGoogleId });

    if (user) {
      // User exists, update last login
      user.lastLogin = new Date();
      if (profilePhoto && !user.profilePhoto) {
        user.profilePhoto = profilePhoto;
      }
      await user.save();
    } else {
      // Check if user exists with email
      user = await User.findOne({ email: normalizedEmail });

      if (user) {
        // User exists, link Google ID
        user.googleId = normalizedGoogleId;
        user.loginProvider = 'google';
        user.lastLogin = new Date();
        if (normalizedFullName && !user.fullName) {
          user.fullName = normalizedFullName;
        }
        if (profilePhoto && !user.profilePhoto) {
          user.profilePhoto = profilePhoto;
        }
        await user.save();
      } else {
        // Create new user
        user = new User({
          googleId: normalizedGoogleId,
          email: normalizedEmail,
          fullName: normalizedFullName,
          profilePhoto,
          username: normalizedEmail.split('@')[0] + '_' + Date.now(),
          role: 'user',
          loginProvider: 'google',
          lastLogin: new Date(),
        });
        await user.save();
      }
    }

    // Generate JWT token
    const token = generateUserToken(user);

    res.json({
      message: 'Google login successful',
      user: user.getProfile(),
      token
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check if email exists
router.post('/check-email', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });
    res.json({ exists: !!user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
