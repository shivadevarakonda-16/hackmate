const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  proficiency: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate',
  },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student',
  },
  college: {
    type: String,
    trim: true,
    default: '',
  },
  year: {
    type: String,
    enum: ['', '1st Year', '2nd Year', '3rd Year', '4th Year', 'Masters / PhD'],
    default: '3rd Year',
  },
  branch: {
    type: String,
    trim: true,
    default: 'Computer Science',
  },
  bio: {
    type: String,
    trim: true,
    default: '',
  },
  avatar: {
    type: String,
    default: '',
  },
  skills: [skillSchema],
  interests: [{
    type: String,
    trim: true,
  }],
  preferredRoles: [{
    type: String,
    trim: true,
  }],
  availability: {
    type: {
      type: String,
      enum: ['Weekdays', 'Weekends', 'Flexible', 'Full-time'],
      default: 'Flexible',
    },
    hoursPerWeek: {
      type: Number,
      default: 15,
      min: 1,
      max: 60,
    },
  },
  experience: {
    hackathonsAttended: {
      type: Number,
      default: 0,
      min: 0,
    },
    githubUrl: {
      type: String,
      default: '',
    },
    linkedinUrl: {
      type: String,
      default: '',
    },
    pastProjects: [{
      title: String,
      description: String,
      link: String,
    }],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual to get skill names as simple array
userSchema.virtual('skillNames').get(function () {
  if (!this.skills || !Array.isArray(this.skills)) return [];
  return this.skills.map(s => (typeof s === 'string' ? s : s.name));
});

// Password hash middleware
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
