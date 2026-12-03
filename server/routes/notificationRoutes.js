'use strict';
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const notificationCtrl = require('../controllers/notificationController');

router.use(authenticate);
router.get('/', notificationCtrl.listNotifications);
router.patch('/read-all', notificationCtrl.markAllRead);

module.exports = router;
