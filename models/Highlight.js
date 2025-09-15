const mongoose = require('mongoose');

const highlightSchema = new mongoose.Schema({
  pdfUuid: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pageNumber: { type: Number, required: true },
  text: { type: String, required: true },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Highlight', highlightSchema);
