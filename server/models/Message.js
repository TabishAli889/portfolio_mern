const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  date: { type: Date, default: Date.now } // Automatically saves when they sent it!
});

module.exports = mongoose.model('Message', messageSchema);