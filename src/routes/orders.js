'use strict';

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', orderController.getAll);
router.post('/', orderController.create);
router.get('/:id', orderController.getById);
router.put('/:id/status', orderController.updateStatus);
router.patch('/:id/status', orderController.updateStatus);

module.exports = router;
