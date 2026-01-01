const express = require('express');
const authRoutes = require('./authRoutes');
const vaultRoutes = require('./vaultRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/vault', vaultRoutes);

module.exports = router;
