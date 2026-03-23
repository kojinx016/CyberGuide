const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  fullName: { type: String, required: true },
  phoneNumber: { type: String },
  adminLevel: { type: String, enum: ['super_admin', 'admin', 'moderator'], default: 'admin' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  accountCreatedAt: { type: Date, default: Date.now },
  profilePhoto: { type: String },
  department: { type: String },
  permissions: { type: [String], default: ['view_reports', 'manage_incidents', 'view_users'] },
  activityLog: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    description: String
  }],
}, { timestamps: true });

// Hash password before saving
AdminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
AdminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get admin profile (excludes password)
AdminSchema.methods.getProfile = function() {
  const adminObject = this.toObject();
  delete adminObject.password;
  return adminObject;
};

// Method to log activity
AdminSchema.methods.logActivity = function(action, description) {
  this.activityLog.push({ action, description });
  return this.save();
};

module.exports = mongoose.model('Admin', AdminSchema);
