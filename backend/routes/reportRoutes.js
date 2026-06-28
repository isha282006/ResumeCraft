const express = require('express');
const router = express.Router();
const {
  getUserReports,
  getReportById,
  toggleBookmark,
  deleteReport,
  getDashboardStats,
  getAdminAnalytics
} = require('../controllers/reportController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, getUserReports);
router.get('/dashboard/stats', protect, getDashboardStats);
router.get('/admin/analytics', protect, admin, getAdminAnalytics);

router.route('/:id')
  .get(protect, getReportById)
  .delete(protect, deleteReport);

router.put('/:id/bookmark', protect, toggleBookmark);

module.exports = router;
