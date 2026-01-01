const { encrypt } = require('../utils/encryption');
const { formatEntry } = require('../utils/transform');

const requiredFields = ['label', 'password'];

const validateEntryPayload = (payload = {}) => {
  const missing = requiredFields.filter((field) => !payload[field]);
  if (missing.length) {
    const error = new Error(`Missing fields: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }
};

const listEntries = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);
    const search = (req.query.search || '').trim().toLowerCase();

    const entries = req.user.entries || [];
    const sorted = [...entries].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    const filtered = search
      ? sorted.filter((entry) => {
          const haystack = `${entry.label} ${entry.username || ''} ${entry.url || ''} ${entry.notes || ''}`.toLowerCase();
          return haystack.includes(search);
        })
      : sorted;

    const total = filtered.length;
    const start = (page - 1) * limit;
    const pageItems = filtered.slice(start, start + limit).map(formatEntry);
    const totalPages = total ? Math.ceil(total / limit) : 0;
    const hasMore = start + pageItems.length < total;

    res.json({
      success: true,
      data: {
        entries: pageItems,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasMore,
          search,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const createEntry = async (req, res, next) => {
  try {
    validateEntryPayload(req.body);

    const entry = {
      label: req.body.label,
      username: req.body.username,
      password: encrypt(req.body.password),
      url: req.body.url,
      notes: req.body.notes,
    };

    req.user.entries.push(entry);
    await req.user.save();

    res.status(201).json({ success: true, data: formatEntry(req.user.entries[req.user.entries.length - 1]) });
  } catch (error) {
    next(error);
  }
};

const updateEntry = async (req, res, next) => {
  try {
    const { entryId } = req.params;
    const entry = req.user.entries.id(entryId);

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry not found' });
    }

    if (req.body.label !== undefined) entry.label = req.body.label;
    if (req.body.username !== undefined) entry.username = req.body.username;
    if (req.body.password) entry.password = encrypt(req.body.password);
    if (req.body.url !== undefined) entry.url = req.body.url;
    if (req.body.notes !== undefined) entry.notes = req.body.notes;

    await req.user.save();

    res.json({ success: true, data: formatEntry(entry) });
  } catch (error) {
    next(error);
  }
};

const deleteEntry = async (req, res, next) => {
  try {
    const { entryId } = req.params;
    const entry = req.user.entries.id(entryId);

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Entry not found' });
    }

    entry.deleteOne();
    await req.user.save();

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { listEntries, createEntry, updateEntry, deleteEntry };
