const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  name: String,
  heroGreeting: String,
  heroHeadline: String,
  heroSubtext: String,
  experienceYears: String,
  happyClients: String,
  projectsCompleted: String,
  aboutMe: String,
  location: String,
  contactEmail: String,
  pictureUrl: String,
  
  // Storage fields for AdminJS File Upload properties
  profileImage: String,
  mimeType: String,
  size: Number,
  filename: String
});

module.exports = mongoose.model('Profile', profileSchema);