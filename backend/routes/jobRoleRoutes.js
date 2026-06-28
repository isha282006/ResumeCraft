const express = require('express');
const router = express.Router();
const {
  getJobRoles,
  seedJobRoles,
  createJobRole,
  updateJobRole,
  deleteJobRole
} = require('../controllers/jobRoleController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getJobRoles)
  .post(protect, admin, createJobRole);

router.post('/seed', seedJobRoles);

router.route('/:id')
  .put(protect, admin, updateJobRole)
  .delete(protect, admin, deleteJobRole);

module.exports = router;
