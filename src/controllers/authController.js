const bcrypt = require('bcrypt');
const User = require('../models/User');
const { encrypt } = require('../utils/encryption');
const { formatUser } = require('../utils/transform');
const { signToken, attachAuthCookie } = require('../utils/token');

const sanitizeEntries = (entries = []) =>
  entries.map((entry) => ({
    ...entry,
    password: encrypt(entry.password),
  }));

const register = async (req, res, next) => {
  try {
    const { email, masterPassword } = req.body;

    if (!email || !masterPassword) {
      return res.status(400).json({ success: false, message: 'Email and master password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Account already exists' });
    }

    const hashedPassword = await bcrypt.hash(masterPassword, 10);
    const user = await User.create({ email, masterPassword: hashedPassword, entries: sanitizeEntries(req.body.entries) });

    const token = signToken({ userId: user._id });
    attachAuthCookie(res, token);

    res.status(201).json({ success: true, data: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, masterPassword } = req.body;
    if (!email || !masterPassword) {
      return res.status(400).json({ success: false, message: 'Email and master password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(masterPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = signToken({ userId: user._id });
    attachAuthCookie(res, token);

    res.json({ success: true, data: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

const me = (req, res) => {
  res.json({ success: true, data: formatUser(req.user) });
};

const logout = (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out' });
};

module.exports = { register, login, me, logout };
