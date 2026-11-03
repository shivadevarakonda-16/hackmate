const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Competition title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  organizer: {
    type: String,
    default: 'HackMate Community',
    trim: true,
  },
  domain: {
    type: String,
    default: 'Artificial Intelligence',
    trim: true,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  requiredSkills: [{
    type: String,
    required: true,
    trim: true,
  }],
  teamSize: {
    min: {
      type: Number,
      default: 2,
      min: 1,
    },
    max: {
      type: Number,
      default: 4,
      min: 1,
    },
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required'],
  },
  prizePool: {
    type: String,
    default: '₹1,00,000',
    trim: true,
  },
  bannerUrl: {
    type: String,
    default: '',
  },
  registrationOpen: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Competition', competitionSchema);
