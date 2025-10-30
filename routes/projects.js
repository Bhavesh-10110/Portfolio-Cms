const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { ensureAuthenticated } = require('../config/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: './public/images/uploads/',
  filename: function(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10000000 }, // 10MB limit
  fileFilter: function(req, file, cb) {
    checkFileType(file, cb);
  }
});

// Check file type
function checkFileType(file, cb) {
  // Allowed extensions
  const filetypes = /jpeg|jpg|png|gif/;
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime type
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb('Error: Images only (jpeg, jpg, png, gif)');
  }
}

// Get projects list
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.render('projects/index', {
      title: 'Projects',
      projects
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to retrieve projects');
    res.redirect('/');
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/projects');
    }
    
    res.render('projects/show', {
      title: project.title,
      project
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to retrieve project');
    res.redirect('/projects');
  }
});

module.exports = router;