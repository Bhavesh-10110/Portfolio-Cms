const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const About = require('../models/About');

// Home/Portfolio page
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    const about = await About.findOne();
    
    res.render('index', { 
      title: 'Portfolio',
      projects,
      about
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { 
      title: 'Error',
      error: 'Server Error'
    });
  }
});

// About page
router.get('/about', async (req, res) => {
  try {
    const about = await About.findOne();
    
    if (!about) {
      return res.status(404).render('error', {
        title: 'Not Found',
        error: 'About information not found'
      });
    }
    
    res.render('about', {
      title: 'About Me',
      about
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Error',
      error: 'Server Error'
    });
  }
});

// Contact page
router.get('/contact', async (req, res) => {
  try {
    const about = await About.findOne();
    
    res.render('contact', {
      title: 'Contact Me',
      about
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', {
      title: 'Error',
      error: 'Server Error'
    });
  }
});

module.exports = router;