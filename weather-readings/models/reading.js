const mongoose = require('mongoose');

const readingSchema = new mongoose.Schema({
  region: { type: String, required: true, trim: true, maxlength: 100 },
  temperature: { type: Number, required: true },
  precipitation: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true }
}, { versionKey: false });

module.exports = mongoose.model('Reading', readingSchema);
