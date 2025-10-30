const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../config/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Project = require('../models/Project');
const About = require('../models/About');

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

// Admin dashboard
router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const projectsCount = await Project.countDocuments();
    const aboutInfo = await About.findOne();
    
    res.render('admin/dashboard', {
      title: 'Dashboard',
      user: req.user,
      projectsCount,
      aboutInfo: aboutInfo ? true : false
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to load dashboard');
    res.redirect('/');
  }
});

// Projects management
router.get('/projects', ensureAuthenticated, async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.render('admin/projects/index', {
      title: 'Manage Projects',
      projects
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to retrieve projects');
    res.redirect('/admin/dashboard');
  }
});

// New project form
router.get('/projects/new', ensureAuthenticated, (req, res) => {
  res.render('admin/projects/new', {
    title: 'Add Project'
  });
});

// Create project
router.post('/projects', ensureAuthenticated, upload.single('image'), async (req, res) => {
  try {
    const { title, description, technologies, githubLink, demoLink, featured } = req.body;
    
    if (!req.file) {
      req.flash('error_msg', 'Please upload an image');
      return res.redirect('/admin/projects/new');
    }

    // Process technologies as an array
    const techArray = technologies.split(',').map(tech => tech.trim());
    
    const newProject = new Project({
      title,
      description,
      technologies: techArray,
      image: `/images/uploads/${req.file.filename}`,
      githubLink,
      demoLink,
      featured: featured === 'on' ? true : false
    });
    
    await newProject.save();
    req.flash('success_msg', 'Project added successfully');
    res.redirect('/admin/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to add project');
    res.redirect('/admin/projects/new');
  }
});

// Edit project form
router.get('/projects/edit/:id', ensureAuthenticated, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/admin/projects');
    }
    
    res.render('admin/projects/edit', {
      title: 'Edit Project',
      project,
      technologies: project.technologies.join(', ')
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to retrieve project');
    res.redirect('/admin/projects');
  }
});

// Update project
router.put('/projects/:id', ensureAuthenticated, upload.single('image'), async (req, res) => {
  try {
    const { title, description, technologies, githubLink, demoLink, featured } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/admin/projects');
    }
    
    // Process technologies as an array
    const techArray = technologies.split(',').map(tech => tech.trim());
    
    // Update project
    project.title = title;
    project.description = description;
    project.technologies = techArray;
    project.githubLink = githubLink;
    project.demoLink = demoLink;
    project.featured = featured === 'on' ? true : false;
    
    // Update image if a new one was uploaded
    if (req.file) {
      // Delete old image if it exists
      if (project.image) {
        const oldImagePath = path.join(__dirname, '../public', project.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      project.image = `/images/uploads/${req.file.filename}`;
    }
    
    await project.save();
    req.flash('success_msg', 'Project updated successfully');
    res.redirect('/admin/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to update project');
    res.redirect(`/admin/projects/edit/${req.params.id}`);
  }
});

// Delete project
router.delete('/projects/:id', ensureAuthenticated, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/admin/projects');
    }
    
    // Delete project image if it exists
    if (project.image) {
      const imagePath = path.join(__dirname, '../public', project.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    await Project.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Project deleted successfully');
    res.redirect('/admin/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to delete project');
    res.redirect('/admin/projects');
  }
});

// About me management
router.get('/about', ensureAuthenticated, async (req, res) => {
  try {
    const about = await About.findOne();
    
    res.render('admin/about/edit', {
      title: 'Manage About Me',
      about,
      skills: about ? about.skills.join(', ') : ''
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to retrieve about information');
    res.redirect('/admin/dashboard');
  }
});

// Update about me
router.post('/about', ensureAuthenticated, upload.single('photo'), async (req, res) => {
  try {
    const { name, profession, bio, skills, email, linkedin, github, twitter, resumeLink } = req.body;
    
    // Process skills as an array
    const skillsArray = skills.split(',').map(skill => skill.trim());
    
    let about = await About.findOne();
    
    if (about) {
      // Update existing about info
      about.name = name;
      about.profession = profession;
      about.bio = bio;
      about.skills = skillsArray;
      about.email = email;
      about.linkedin = linkedin;
      about.github = github;
      about.twitter = twitter;
      about.resumeLink = resumeLink;
      about.updatedAt = Date.now();
      
      // Update photo if a new one was uploaded
      if (req.file) {
        // Delete old photo if it exists
        if (about.photo) {
          const oldPhotoPath = path.join(__dirname, '../public', about.photo);
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
          }
        }
        about.photo = `/images/uploads/${req.file.filename}`;
      }
    } else {
      // Create new about info
      about = new About({
        name,
        profession,
        bio,
        skills: skillsArray,
        email,
        linkedin,
        github,
        twitter,
        resumeLink,
        photo: req.file ? `/images/uploads/${req.file.filename}` : ''
      });
    }
    
    await about.save();
    req.flash('success_msg', 'About information updated successfully');
    res.redirect('/admin/about');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Failed to update about information');
    res.redirect('/admin/about');
  }
});

module.exports = router;