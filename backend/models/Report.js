const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  jobRoleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobRole',
    default: null
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  sectionScores: {
    personalInfo: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    keywordMatch: { type: Number, default: 0 },
    grammar: { type: Number, default: 0 }
  },
  missingSections: {
    type: [String],
    default: []
  },
  keywordAnalysis: {
    matched: { type: [String], default: [] },
    missing: { type: [String], default: [] },
    matchPercentage: { type: Number, default: 0 },
    suggested: { type: [String], default: [] }
  },
  grammarAnalysis: [{
    type: { type: String }, // e.g. "repeated_words", "extra_spaces", "capitalization", "weak_verb", "passive_voice", "typo"
    message: { type: String },
    context: { type: String }, // snippet where it was found
    suggestion: { type: String }
  }],
  isBookmarked: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', reportSchema);
