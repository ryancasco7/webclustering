const mongoose = require('mongoose');

const clusterSchema = new mongoose.Schema({
  clusterId: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  centroid: {
    type: [Number], // Array of numbers representing cluster center
    required: true
  },
  memberCount: {
    type: Number,
    default: 0
  },
  averageScores: {
    type: Map,
    of: Number // competency area -> average score
  },
  characteristics: [{
    competencyArea: String,
    strength: Boolean, // true if this is a strength for this cluster
    averageScore: Number
  }],
  trainingRecommendations: [{
    title: String,
    description: String,
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    },
    competencyAreas: [String]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Cluster', clusterSchema);
