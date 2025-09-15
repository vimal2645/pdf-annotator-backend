const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const PDF = require('../models/Pdf');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uuid = uuidv4();
    cb(null, uuid + '.pdf');
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files allowed'), false);
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload PDF
router.post('/upload', auth, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const uuid = path.parse(req.file.filename).name;
    
    const pdf = new PDF({
      uuid: uuid,
      filename: req.file.filename,
      originalName: req.file.originalname,
      userId: req.user._id,
      fileSize: req.file.size
    });

    await pdf.save();
    
    res.json({ uuid: uuid, message: 'PDF uploaded successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Upload failed' });
  }
});

// Get user's PDFs
router.get('/my-pdfs', auth, async (req, res) => {
  try {
    const pdfs = await PDF.find({ userId: req.user._id }).sort({ uploadedAt: -1 });
    res.json(pdfs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching PDFs' });
  }
});

// Get specific PDF
router.get('/:uuid', auth, async (req, res) => {
  try {
    const pdf = await PDF.findOne({ uuid: req.params.uuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }
    res.json(pdf);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching PDF' });
  }
});

// Delete PDF
router.delete('/:uuid', auth, async (req, res) => {
  try {
    const pdf = await PDF.findOne({ uuid: req.params.uuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', 'uploads', pdf.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await PDF.deleteOne({ uuid: req.params.uuid, userId: req.user._id });
    res.json({ message: 'PDF deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting PDF' });
  }
});

module.exports = router;
