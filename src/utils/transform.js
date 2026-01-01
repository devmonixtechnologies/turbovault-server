const { decrypt } = require('./encryption');

const formatEntry = (entry) => ({
  id: entry._id.toString(),
  label: entry.label,
  username: entry.username,
  password: decrypt(entry.password),
  url: entry.url,
  notes: entry.notes,
  createdAt: entry.createdAt,
  updatedAt: entry.updatedAt,
});

const formatUser = (user) => ({
  id: user._id.toString(),
  email: user.email,
  entries: user.entries?.map(formatEntry) || [],
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

module.exports = { formatEntry, formatUser };
