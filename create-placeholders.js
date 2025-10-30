// create-placeholders.js - Creates placeholder images for the sample projects
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'images', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory');
}

// Simple HTML templates for placeholder images with different colors
const createPlaceholderSvg = (text, bgColor) => {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400">
    <rect width="800" height="400" fill="${bgColor}" />
    <text x="400" y="200" font-family="Arial" font-size="32" fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text>
  </svg>`;
};

// Create placeholder images
const placeholders = [
  { name: 'ecommerce-project.jpg', text: 'E-Commerce Project', color: '#4e73df' },
  { name: 'weather-app.jpg', text: 'Weather App', color: '#1cc88a' },
  { name: 'portfolio-cms.jpg', text: 'Portfolio CMS', color: '#f6c23e' },
  { name: 'task-app.jpg', text: 'Task Management App', color: '#e74a3b' }
];

placeholders.forEach(placeholder => {
  const filePath = path.join(uploadsDir, placeholder.name);
  const svgContent = createPlaceholderSvg(placeholder.text, placeholder.color);
  
  fs.writeFileSync(filePath, svgContent);
  console.log(`Created placeholder image: ${placeholder.name}`);
});

console.log('All placeholder images created successfully');