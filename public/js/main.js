// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Auto close alerts after 5 seconds
  setTimeout(function() {
    var alerts = document.querySelectorAll('.alert');
    alerts.forEach(function(alert) {
      var alertInstance = new bootstrap.Alert(alert);
      alertInstance.close();
    });
  }, 5000);

  // Enable tooltips everywhere
  var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Enable popovers everywhere
  var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
  var popoverList = popoverTriggerList.map(function (popoverTriggerEl) {
    return new bootstrap.Popover(popoverTriggerEl);
  });

  // Add active class to current navigation item
  var path = window.location.pathname;
  var navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  
  navLinks.forEach(function(link) {
    var href = link.getAttribute('href');
    if (href === path || (href !== '/' && path.startsWith(href))) {
      link.classList.add('active');
    }
  });

  // Custom file input label
  var customFileInputs = document.querySelectorAll('input[type="file"].form-control');
  customFileInputs.forEach(function(input) {
    input.addEventListener('change', function(e) {
      var fileName = e.target.files[0]?.name || 'No file chosen';
      var label = input.nextElementSibling;
      if (label && label.classList.contains('form-file-label')) {
        label.textContent = fileName;
      }
    });
  });
});