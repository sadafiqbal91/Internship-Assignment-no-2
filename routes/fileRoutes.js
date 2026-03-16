const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { uploadFile, getFile, deleteFile, getAllFiles } = require('../controllers/fileController');

// @route GET /api/files
// @desc  Get all files
router.get('/', getAllFiles);

// @route POST /api/files/upload
// @desc  Uploads file to DB
router.post('/upload', upload.single('file'), uploadFile);

// @route GET /api/files/:filename
// @desc  Display Single File Object
router.get('/:filename', getFile);

// @route DELETE /api/files/:id
// @desc  Delete File
router.delete('/:id', deleteFile);

module.exports = router;
