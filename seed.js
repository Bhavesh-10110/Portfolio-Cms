// seed.js - Script to add test data to MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

// Import the Project model
const Project = require('./models/Project');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/portfolio-cms')
  .then(() => console.log('MongoDB Connected for seeding data'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// Sample project data
const projectData = [
  {
    title: 'E-Commerce Website',
    description: 'A full-featured e-commerce website built with the MERN stack. Features include user authentication, product catalog, shopping cart, checkout process, and admin dashboard for managing products and orders.',
    technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'Redux', 'Bootstrap'],
    image: '/images/uploads/ecommerce-project.jpg',
    githubLink: 'https://github.com/example/ecommerce',
    demoLink: 'https://ecommerce-demo.example.com',
    featured: true,
    createdAt: new Date()
  },
  {
    title: 'Weather App',
    description: 'A responsive weather application that provides current weather data and forecasts for locations worldwide. Built with modern JavaScript and integrates with the OpenWeather API.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'API Integration', 'Responsive Design'],
    image: '/images/uploads/weather-app.jpg',
    githubLink: 'https://github.com/example/weather-app',
    demoLink: 'https://weather-demo.example.com',
    featured: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
  },
  {
    title: 'Portfolio CMS',
    description: 'A content management system for creating and managing a portfolio website. Built with Express.js and MongoDB with a clean, responsive interface. Includes projects management, about section, and contact form.',
    technologies: ['Node.js', 'Express', 'MongoDB', 'EJS', 'Bootstrap', 'Passport.js'],
    image: '/images/uploads/portfolio-cms.jpg',
    githubLink: 'https://github.com/example/portfolio-cms',
    demoLink: 'https://portfolio-cms.example.com',
    featured: true,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
  },
  {
    title: 'Task Management App',
    description: 'A task management application that helps users organize their daily tasks, set priorities, and track progress. Features include drag-and-drop organization, calendar integration, and task categorization.',
    technologies: ['Angular', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    image: '/images/uploads/task-app.jpg',
    githubLink: 'https://github.com/example/task-manager',
    demoLink: 'https://tasks.example.com',
    featured: false,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
  }
];

// Create sample images folder for uploads if it doesn't exist
const fs = require('fs');
const path = require('path');
const uploadDir = path.join(__dirname, 'public', 'images', 'uploads');

if (!fs.existsSync(uploadDir)){
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created uploads directory');
}

// Copy sample images to the uploads directory
const sampleImagesDir = path.join(__dirname, 'seed-images');
if (!fs.existsSync(sampleImagesDir)){
  fs.mkdirSync(sampleImagesDir);
  console.log('Created seed-images directory for sample images');
  console.log('Note: You should manually add some sample JPG images to this directory');
  console.log('Named: ecommerce-project.jpg, weather-app.jpg, portfolio-cms.jpg, task-app.jpg');
}

// Try to copy any available sample images
try {
  const sampleImages = ['ecommerce-project.jpg', 'weather-app.jpg', 'portfolio-cms.jpg', 'task-app.jpg'];
  sampleImages.forEach(img => {
    const sourcePath = path.join(sampleImagesDir, img);
    const destPath = path.join(uploadDir, img);
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      console.log(`Copied ${img} to uploads directory`);
    } else {
      // Create a simple placeholder image if the sample doesn't exist
      fs.writeFileSync(destPath, 'Sample image placeholder', 'utf8');
      console.log(`Created placeholder for ${img}`);
    }
  });
} catch (err) {
  console.error('Error handling sample images:', err);
}

// Function to seed data
async function seedData() {
  try {
    // First, clear existing projects
    await Project.deleteMany({});
    console.log('Cleared existing projects');
    
    // Insert the new projects
    const createdProjects = await Project.insertMany(projectData);
    console.log(`Successfully added ${createdProjects.length} projects to the database`);
    
    mongoose.disconnect();
    console.log('Database connection closed');
  } catch (err) {
    console.error('Error seeding data:', err);
    mongoose.disconnect();
  }
}

// Run the seed function
seedData();