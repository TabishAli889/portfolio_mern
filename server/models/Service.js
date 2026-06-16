const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  idNum: String, // e.g., "01"
  title: String,
  description: String
});

module.exports = mongoose.model('Service', serviceSchema);