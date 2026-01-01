const express = require('express');
const auth = require('../middleware/auth');
const { listEntries, createEntry, updateEntry, deleteEntry } = require('../controllers/vaultController');

const router = express.Router();

router.use(auth);
router.get('/', listEntries);
router.post('/', createEntry);
router.put('/:entryId', updateEntry);
router.delete('/:entryId', deleteEntry);

module.exports = router;
