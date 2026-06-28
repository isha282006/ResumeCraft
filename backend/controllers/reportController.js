const Report = require('../models/Report');
const Resume = require('../models/Resume');
const JobRole = require('../models/JobRole');
const User = require('../models/User');

/**
 * @desc    Get user's reports (with search & filter options)
 * @route   GET /api/reports
 * @access  Private
 */
const getUserReports = async (req, res) => {
  try {
    const { search, bookmarked, minScore, jobRoleId } = req.query;
    
    let query = { userId: req.user.id };

    if (bookmarked === 'true') {
      query.isBookmarked = true;
    }

    if (minScore) {
      query.score = { $gte: Number(minScore) };
    }

    if (jobRoleId) {
      query.jobRoleId = jobRoleId;
    }

    let reports = await Report.find(query)
      .populate('resumeId')
      .populate('jobRoleId')
      .sort({ createdAt: -1 });

    // Handle search query (matches against resume filename or job role title)
    if (search) {
      const searchLower = search.toLowerCase();
      reports = reports.filter(r => {
        const fileMatch = r.resumeId && r.resumeId.filename.toLowerCase().includes(searchLower);
        const roleMatch = r.jobRoleId && r.jobRoleId.title.toLowerCase().includes(searchLower);
        return fileMatch || roleMatch;
      });
    }

    return res.json({ success: true, data: reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get a single report details
 * @route   GET /api/reports/:id
 * @access  Private
 */
const getReportById = async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user.id })
      .populate('resumeId')
      .populate('jobRoleId');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    return res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error fetching report detail:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Toggle bookmark status of a report
 * @route   PUT /api/reports/:id/bookmark
 * @access  Private
 */
const toggleBookmark = async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user.id });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    report.isBookmarked = !report.isBookmarked;
    await report.save();

    return res.json({ success: true, data: report });
  } catch (error) {
    console.error('Error toggling bookmark:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a report
 * @route   DELETE /api/reports/:id
 * @access  Private
 */
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user.id });
    if (!report) {
      // Check if user is Admin to allow override
      if (req.user.role === 'admin') {
        const adminReport = await Report.findById(req.params.id);
        if (!adminReport) {
          return res.status(404).json({ success: false, message: 'Report not found.' });
        }
        await adminReport.deleteOne();
        return res.json({ success: true, message: 'Report deleted by admin successfully.' });
      }
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    await report.deleteOne();
    return res.json({ success: true, message: 'Report deleted successfully.' });
  } catch (error) {
    console.error('Error deleting report:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/reports/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res) => {
  try {
    // 1. Gather upload and reports count
    const totalAnalyses = await Report.countDocuments({ userId: req.user.id });
    const totalResumes = await Resume.countDocuments({ userId: req.user.id });
    const bookmarkedCount = await Report.countDocuments({ userId: req.user.id, isBookmarked: true });

    // 2. Calculate average score
    const reports = await Report.find({ userId: req.user.id }).select('score createdAt sectionScores');
    const totalScoreSum = reports.reduce((acc, curr) => acc + curr.score, 0);
    const averageScore = totalAnalyses > 0 ? Math.round(totalScoreSum / totalAnalyses) : 0;

    // 3. Generate score progress history (e.g. chronologically ordered scores)
    const scoreProgress = reports
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(r => ({
        date: r.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: r.score
      }))
      .slice(-10); // get last 10 entries for charting

    // 4. Get recent analyses with basic details
    const recentAnalyses = await Report.find({ userId: req.user.id })
      .populate('resumeId', 'filename')
      .populate('jobRoleId', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    // 5. Gather category average counts
    let sectionAverages = { personalInfo: 0, education: 0, skills: 0, projects: 0, experience: 0, formatting: 0, keywordMatch: 0, grammar: 0 };
    if (totalAnalyses > 0) {
      reports.forEach(r => {
        if (r.sectionScores) {
          sectionAverages.personalInfo += r.sectionScores.personalInfo || 0;
          sectionAverages.education += r.sectionScores.education || 0;
          sectionAverages.skills += r.sectionScores.skills || 0;
          sectionAverages.projects += r.sectionScores.projects || 0;
          sectionAverages.experience += r.sectionScores.experience || 0;
          sectionAverages.formatting += r.sectionScores.formatting || 0;
          sectionAverages.keywordMatch += r.sectionScores.keywordMatch || 0;
          sectionAverages.grammar += r.sectionScores.grammar || 0;
        }
      });
      Object.keys(sectionAverages).forEach(k => {
        sectionAverages[k] = Math.round(sectionAverages[k] / totalAnalyses);
      });
    }

    return res.json({
      success: true,
      data: {
        stats: {
          totalAnalyses,
          averageScore,
          bookmarkedCount,
          totalResumes
        },
        sectionAverages,
        scoreProgress,
        recentAnalyses: recentAnalyses.map(r => ({
          reportId: r._id,
          filename: r.resumeId ? r.resumeId.filename : 'Unknown_Resume.pdf',
          jobRole: r.jobRoleId ? r.jobRoleId.title : 'Generic Tech',
          score: r.score,
          date: r.createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard statistics:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get admin analytics overview
 * @route   GET /api/reports/admin/analytics
 * @access  Private/Admin
 */
const getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalResumes = await Resume.countDocuments({});
    const totalReports = await Report.countDocuments({});
    const totalRoles = await JobRole.countDocuments({});

    // Count user growth (simple list of last 10 users registered)
    const recentUsers = await User.find({}).select('name email role createdAt').sort({ createdAt: -1 }).limit(10);
    
    // Count average scores across the whole system
    const allReports = await Report.find({}).select('score');
    const systemAverageScore = allReports.length > 0
      ? Math.round(allReports.reduce((sum, r) => sum + r.score, 0) / allReports.length)
      : 0;

    // Users and their analysis counts
    const users = await User.find({}).select('name email role');
    const usersWithStats = await Promise.all(users.map(async (u) => {
      const analysesCount = await Report.countDocuments({ userId: u._id });
      const lastAnalysis = await Report.findOne({ userId: u._id }).sort({ createdAt: -1 }).select('createdAt');
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        analysesCount,
        lastAnalysisDate: lastAnalysis ? lastAnalysis.createdAt : null
      };
    }));

    return res.json({
      success: true,
      data: {
        metrics: {
          totalUsers,
          totalResumes,
          totalReports,
          totalRoles,
          systemAverageScore
        },
        usersList: usersWithStats,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Error fetching admin analytics:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserReports,
  getReportById,
  toggleBookmark,
  deleteReport,
  getDashboardStats,
  getAdminAnalytics
};
