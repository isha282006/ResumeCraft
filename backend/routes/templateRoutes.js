const express = require('express');
const router = express.Router();
const {
  getTemplates,
  seedTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate
} = require('../controllers/templateController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getTemplates)
  .post(protect, admin, createTemplate);

router.post('/seed', seedTemplates);

router.route('/:id')
  .put(protect, admin, updateTemplate)
  .delete(protect, admin, deleteTemplate);

module.exports = router;
