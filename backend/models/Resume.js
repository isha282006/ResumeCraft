const mongoose = require('mongoose');

const resumeVersionSchema = new mongoose.Schema({
  version: {
    type: Number,
    required: true
  },
  parsedText: {
    type: String,
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  parsedText: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  versions: [resumeVersionSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Resume', resumeSchema);
