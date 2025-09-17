const mongoose = require('mongoose');

const competencyAreaSchema = new mongoose.Schema({
  area: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  questions: [{
    question: {
      type: String,
      required: true
    },
    options: [{
      value: Number,
      text: String
    }]
  }]
});

const assessmentToolSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  version: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  competencyAreas: [competencyAreaSchema],
  instructions: {
    type: String,
    required: true
  },
  ratingScale: {
    min: {
      type: Number,
      default: 1
    },
    max: {
      type: Number,
      default: 5
    },
    labels: {
      type: Map,
      of: String // 1: "Poor", 2: "Fair", etc.
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AssessmentTool', assessmentToolSchema);
