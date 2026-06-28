const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const Report = require('../models/Report');
const JobRole = require('../models/JobRole');
const { analyzeResume } = require('../utils/atsAnalyzer');

/**
 * Helper: Parse PDF buffer into text
 */
const parsePdfBuffer = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file. Ensure the file is not corrupted.');
  }
};

/**
 * @desc    Upload & Analyze Resume
 * @route   POST /api/resumes/upload
 * @access  Private (Multer upload)
 */
const uploadAndAnalyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const { jobRoleId, existingResumeId } = req.body;
    
    // 1. Parse PDF to Text
    const parsedText = await parsePdfBuffer(req.file.buffer);
    const size = req.file.size;
    const filename = req.file.originalname;

    // 2. Fetch Job Role if selected
    let jobRole = null;
    if (jobRoleId) {
      jobRole = await JobRole.findById(jobRoleId);
    }

    let resume;
    let versionNumber = 1;

    // 3. Save or Update Resume document
    if (existingResumeId) {
      // Find existing resume and append new version
      resume = await Resume.findOne({ _id: existingResumeId, userId: req.user.id });
      if (!resume) {
        return res.status(404).json({ success: false, message: 'Existing resume reference not found.' });
      }
      
      // Add current state to versions history before updating
      resume.versions.push({
        version: resume.versions.length + 1,
        parsedText: resume.parsedText,
        filename: resume.filename,
        size: resume.size,
        createdAt: resume.createdAt
      });

      versionNumber = resume.versions.length + 1;
      resume.parsedText = parsedText;
      resume.filename = filename;
      resume.size = size;
      await resume.save();
    } else {
      // Check if resume with same name exists to automatically make a new version
      const existingSameName = await Resume.findOne({ filename, userId: req.user.id });
      if (existingSameName) {
        resume = existingSameName;
        resume.versions.push({
          version: resume.versions.length + 1,
          parsedText: resume.parsedText,
          filename: resume.filename,
          size: resume.size,
          createdAt: resume.createdAt
        });
        versionNumber = resume.versions.length + 1;
        resume.parsedText = parsedText;
        resume.size = size;
        await resume.save();
      } else {
        // Create new Resume
        resume = await Resume.create({
          userId: req.user.id,
          filename,
          parsedText,
          size,
          versions: []
        });
      }
    }

    // 4. Run rule-based ATS analysis
    const analysis = analyzeResume(parsedText, jobRole);

    // 5. Create Report document
    const report = await Report.create({
      userId: req.user.id,
      resumeId: resume._id,
      jobRoleId: jobRole ? jobRole._id : null,
      score: analysis.score,
      sectionScores: analysis.sectionScores,
      missingSections: analysis.missingSections,
      keywordAnalysis: analysis.keywordAnalysis,
      grammarAnalysis: analysis.grammarAnalysis
    });

    return res.status(201).json({
      success: true,
      data: {
        resumeId: resume._id,
        reportId: report._id,
        filename: resume.filename,
        version: versionNumber,
        score: report.score,
        sectionScores: report.sectionScores,
        missingSections: report.missingSections,
        keywordAnalysis: report.keywordAnalysis,
        grammarAnalysis: report.grammarAnalysis,
        createdAt: report.createdAt
      }
    });
  } catch (error) {
    console.error('Upload and analysis process error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's resume list
 * @route   GET /api/resumes
 * @access  Private
 */
const getUserResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ success: true, data: resumes });
  } catch (error) {
    console.error('Error fetching resumes:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Compare two resumes (Reports)
 * @route   POST /api/resumes/compare
 * @access  Private
 */
const compareResumes = async (req, res) => {
  try {
    const { reportId1, reportId2 } = req.body;

    if (!reportId1 || !reportId2) {
      return res.status(400).json({ success: false, message: 'Please provide two report IDs to compare.' });
    }

    const report1 = await Report.findOne({ _id: reportId1, userId: req.user.id }).populate('resumeId').populate('jobRoleId');
    const report2 = await Report.findOne({ _id: reportId2, userId: req.user.id }).populate('resumeId').populate('jobRoleId');

    if (!report1 || !report2) {
      return res.status(404).json({ success: false, message: 'One or both reports not found.' });
    }

    return res.json({
      success: true,
      data: {
        resume1: {
          id: report1.resumeId._id,
          filename: report1.resumeId.filename,
          jobRole: report1.jobRoleId ? report1.jobRoleId.title : 'Generic Tech',
          score: report1.score,
          sectionScores: report1.sectionScores,
          missingSections: report1.missingSections,
          keywordMatch: report1.keywordAnalysis,
          typosCount: report1.grammarAnalysis.filter(g => g.type === 'typo').length,
          grammarErrorsCount: report1.grammarAnalysis.filter(g => g.type !== 'typo').length,
          createdAt: report1.createdAt
        },
        resume2: {
          id: report2.resumeId._id,
          filename: report2.resumeId.filename,
          jobRole: report2.jobRoleId ? report2.jobRoleId.title : 'Generic Tech',
          score: report2.score,
          sectionScores: report2.sectionScores,
          missingSections: report2.missingSections,
          keywordMatch: report2.keywordAnalysis,
          typosCount: report2.grammarAnalysis.filter(g => g.type === 'typo').length,
          grammarErrorsCount: report2.grammarAnalysis.filter(g => g.type !== 'typo').length,
          createdAt: report2.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Error comparing resumes:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete user's resume
 * @route   DELETE /api/resumes/:id
 * @access  Private
 */
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    await resume.deleteOne();
    // Also delete reports associated with this resume
    await Report.deleteMany({ resumeId: req.params.id });

    return res.json({ success: true, message: 'Resume and associated reports deleted successfully.' });
  } catch (error) {
    console.error('Error deleting resume:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadAndAnalyzeResume,
  getUserResumes,
  compareResumes,
  deleteResume
};
