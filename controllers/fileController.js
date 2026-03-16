const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');

// Get File by ID or filename
// The file is stored in two collections: fs.files (metadata) and fs.chunks (binary data)
// Using multer-gridfs-storage puts files in `uploads.files` and `uploads.chunks`

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, {
      bucketName: 'uploads'
    });

    // Generate unique filename
    const crypto = require('crypto');
    const path = require('path');
    const filename = crypto.randomBytes(16).toString('hex') + path.extname(req.file.originalname);

    // Upload file to GridFS
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: req.file.mimetype
    });

    uploadStream.end(req.file.buffer);

    uploadStream.on('finish', () => {
      res.status(201).json({
        success: true,
        message: 'File uploaded successfully',
        file: {
          id: uploadStream.id,
          filename: filename,
          contentType: req.file.mimetype,
          size: req.file.size
        }
      });
    });

    uploadStream.on('error', (error) => {
      res.status(500).json({ success: false, message: error.message });
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFile = async (req, res) => {
  try {
    const filename = req.params.filename;
    
    // We get the native db object from our mongoose connection
    const db = mongoose.connection.db;
    
    // Create an instance of the GridFS bucket
    const bucket = new GridFSBucket(db, {
      bucketName: 'uploads' 
    });

    // Find the file metadata
    const files = await bucket.find({ filename: filename }).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    const fileMeta = files[0];

    // Optional: send correct content type header for browser rendering preview
    res.set('Content-Type', fileMeta.contentType);

    // Create a read stream and pipe it to standard response
    const downloadStream = bucket.openDownloadStream(fileMeta._id);
    
    downloadStream.on('error', (error) => {
        res.status(500).json({ success: false, message: 'Error downloading file stream' });
    });

    downloadStream.pipe(res);

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFile = async (req, res) => {
    try {
        const id = new mongoose.Types.ObjectId(req.params.id);
        const db = mongoose.connection.db;
        const bucket = new GridFSBucket(db, {
            bucketName: 'uploads'
        });
        
        // Find file metadata first
        const files = await bucket.find({ _id: id }).toArray();

        // Check if file exists
        if (!files || files.length === 0) {
             return res.status(404).json({ success: false, message: 'File not found' });
        }

        // Delete file and associated chunks by id
        await bucket.delete(id);

        res.status(200).json({ success: true, message: 'File deleted successfully', id: id });
    } catch (error) {
        if (error.code === 'ENOENT' || error.message.includes('not found')) {
             return res.status(404).json({ success: false, message: 'File not found for deletion' });
         }
        res.status(500).json({ success: false, message: error.message });
    }
}

const getAllFiles = async (req, res) => {
    try {
        const db = mongoose.connection.db;
        const bucket = new GridFSBucket(db, {
            bucketName: 'uploads'
        });

        const files = await bucket.find({}).toArray();

        if (!files || files.length === 0) {
            return res.status(200).json({ success: true, message: 'No files found', files: [] });
        }

        res.status(200).json({ success: true, files: files });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
  uploadFile,
  getFile,
  deleteFile,
  getAllFiles
};
