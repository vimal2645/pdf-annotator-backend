const express = require('express');
const Highlight = require('../models/Highlight');
const auth = require('../middleware/auth');

const router = express.Router();

// Create highlight
router.post('/', auth, async (req, res) => {
  try {
    const highlight = new Highlight({
      ...req.body,
      userId: req.user._id
    });
    await highlight.save();
    res.status(201).json(highlight);
  } catch (error) {
    res.status(500).json({ message: 'Error creating highlight' });
  }
});

// Get highlights for a PDF
router.get('/:pdfUuid', auth, async (req, res) => {
  try {
    const highlights = await Highlight.find({
      pdfUuid: req.params.pdfUuid,
      userId: req.user._id
    }).sort({ pageNumber: 1, createdAt: 1 });
    res.json(highlights);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching highlights' });
  }
});

// Delete highlight
router.delete('/:id', auth, async (req, res) => {
  try {
    await Highlight.deleteOne({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Highlight deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting highlight' });
  }
});

module.exports = router;
