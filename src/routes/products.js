'use strict';

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// Public routes
router.get('/', productController.getAll);
router.get('/:id', productController.getById);

// Protected routes (admin only)
router.post('/', authenticate, requireAdmin, productController.create);
router.put('/:id', authenticate, requireAdmin, productController.update);
router.patch('/:id', authenticate, requireAdmin, productController.update);
router.delete('/:id', authenticate, requireAdmin, productController.remove);

module.exports = router;
