const multer = require('multer');
const crypto = require('crypto');
const path = require('path');

// Use memory storage instead of GridFS storage
const storage = multer.memoryStorage();

// Configure Multer
const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Set an arbitrary limit like 5MB, adjust as needed
  },
  fileFilter: (req, file, cb) => {
    // Basic file validation example, blocking executables
    if (file.mimetype === 'application/x-msdownload' || file.mimetype === 'application/x-dosexec') {
        return cb(new Error('Invalid file type.'), false);
    }
    cb(null, true);
  }
});

module.exports = upload;
