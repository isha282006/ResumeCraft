const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  uploadAndAnalyzeResume,
  getUserResumes,
  compareResumes,
  deleteResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

// Multer memory storage config with validations
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Max 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Please upload a PDF resume.'), false);
    }
  }
});

// Middleware wrapper to handle Multer validation errors gracefully
const handleUploadMiddleware = (req, res, next) => {
  const uploadSingle = upload.single('file');
  uploadSingle(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File is too large. Maximum allowed size is 5MB.' });
      }
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.post('/upload', protect, handleUploadMiddleware, uploadAndAnalyzeResume);
router.get('/', protect, getUserResumes);
router.post('/compare', protect, compareResumes);
router.delete('/:id', protect, deleteResume);

module.exports = router;
