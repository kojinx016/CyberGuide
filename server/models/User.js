const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: false, unique: true, sparse: true, trim: true, lowercase: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: false },
  resetPasswordToken: { type: String },
  resetPasswordExpiresAt: { type: Date },
  fullName: { type: String, required: true },
  phoneNumber: { type: String },
  role: { type: String, default: 'user', enum: ['user', 'admin'] },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  numberOfIncidentsReported: { type: Number, default: 0 },
  accountCreatedAt: { type: Date, default: Date.now },
  profilePhoto: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  zipCode: { type: String },
  country: { type: String },
  // Social Login Fields
  googleId: { type: String, unique: true, sparse: true },
  loginProvider: { type: String, enum: ['local', 'google'], default: 'local' },
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function(next) {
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
UserSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) {
    return false; // Social login users don't have passwords
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get user profile (excludes password)
UserSchema.methods.getProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

module.exports = mongoose.model('User', UserSchema);
