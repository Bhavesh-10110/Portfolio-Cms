const mongoose = require('mongoose');

const AboutSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  profession: {
    type: String,
    required: true
  },
  bio: {
    type: String,
    required: true
  },
  skills: {
    type: [String],
    required: true
  },
  photo: {
    type: String
  },
  resumeLink: {
    type: String
  },
  email: {
    type: String
  },
  linkedin: {
    type: String
  },
  github: {
    type: String
  },
  twitter: {
    type: String
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('About', AboutSchema);