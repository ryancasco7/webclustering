const mongoose = require('mongoose');

const competencyAreaSchema = new mongoose.Schema({
  area: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  description: {
    type: String
  }
});

const assessmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assessmentVersion: {
    type: String,
    default: '1.0'
  },
  competencyAreas: [competencyAreaSchema],
  totalScore: {
    type: Number,
    required: true
  },
  averageScore: {
    type: Number,
    required: true
  },
  clusterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cluster'
  },
  recommendations: [{
    type: String
  }],
  completedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Calculate total and average scores before saving
assessmentSchema.pre('save', function(next) {
  if (this.competencyAreas && this.competencyAreas.length > 0) {
    this.totalScore = this.competencyAreas.reduce((sum, area) => sum + area.rating, 0);
    this.averageScore = this.totalScore / this.competencyAreas.length;
  }
  next();
});

module.exports = mongoose.model('Assessment', assessmentSchema);
