const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const passwordEntrySchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    username: { type: String },
    password: { type: String, required: true },
    url: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    masterPassword: { type: String, required: true },
    entries: [passwordEntrySchema],
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.masterPassword);
};

module.exports = mongoose.model('User', userSchema);
