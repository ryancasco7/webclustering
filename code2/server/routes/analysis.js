const express = require('express');
const kmeans = require('ml-kmeans');
const { Matrix } = require('ml-matrix');
const Assessment = require('../models/Assessment');
const Cluster = require('../models/Cluster');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/analysis/run-clustering
// @desc    Run K-means clustering on assessment data
// @access  Private (Admin only)
router.post('/run-clustering', [auth, adminOnly], async (req, res) => {
  try {
    const { k = 3, useUploadedData = false } = req.body;

    // Get all active assessments
    const assessments = await Assessment.find({ isActive: true })
      .populate('userId', 'firstName lastName username');

    if (assessments.length < k) {
      return res.status(400).json({ 
        message: `Not enough data for clustering. Need at least ${k} assessments, found ${assessments.length}` 
      });
    }

    // Prepare data for clustering
    const competencyAreas = [
      'Content Knowledge',
      'Pedagogical Knowledge', 
      'ICT Integration',
      'Classroom Management',
      'Assessment and Evaluation',
      'Professional Development',
      'Community Engagement',
      'Research and Innovation',
      'Leadership and Management',
      'Cultural Sensitivity',
      'Special Needs Education',
      'Environmental Education',
      'Values Education'
    ];

    const dataMatrix = [];
    const assessmentIds = [];

    assessments.forEach(assessment => {
      const row = new Array(competencyAreas.length).fill(0);
      
      assessment.competencyAreas.forEach(area => {
        const index = competencyAreas.indexOf(area.area);
        if (index !== -1) {
          row[index] = area.rating;
        }
      });
      
      dataMatrix.push(row);
      assessmentIds.push(assessment._id);
    });

    // Run K-means clustering
    const matrix = new Matrix(dataMatrix);
    const result = kmeans(matrix, k, { initialization: 'kmeans++' });

    // Clear existing clusters
    await Cluster.deleteMany({});

    // Create new clusters
    const clusters = [];
    const clusterStats = {};

    for (let i = 0; i < k; i++) {
      const clusterMembers = [];
      const memberScores = {};

      // Initialize member scores for each competency area
      competencyAreas.forEach(area => {
        memberScores[area] = [];
      });

      // Collect members and their scores
      result.clusters.forEach((clusterId, index) => {
        if (clusterId === i) {
          clusterMembers.push(assessmentIds[index]);
          
          // Collect scores for this member
          competencyAreas.forEach((area, areaIndex) => {
            memberScores[area].push(dataMatrix[index][areaIndex]);
          });
        }
      });

      // Calculate average scores for each competency area
      const averageScores = {};
      const characteristics = [];

      competencyAreas.forEach(area => {
        const scores = memberScores[area];
        const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        averageScores[area] = avgScore;
        
        characteristics.push({
          competencyArea: area,
          strength: avgScore >= 4.0,
          averageScore: avgScore
        });
      });

      // Generate cluster name based on characteristics
      const strengths = characteristics.filter(c => c.strength);
      const clusterName = generateClusterName(strengths, i);

      const cluster = new Cluster({
        clusterId: i,
        name: clusterName,
        description: generateClusterDescription(strengths, clusterMembers.length),
        centroid: result.centroids[i],
        memberCount: clusterMembers.length,
        averageScores: averageScores,
        characteristics: characteristics,
        trainingRecommendations: generateTrainingRecommendations(characteristics)
      });

      await cluster.save();
      clusters.push(cluster);

      // Update assessments with cluster assignment
      await Assessment.updateMany(
        { _id: { $in: clusterMembers } },
        { clusterId: cluster._id }
      );

      clusterStats[i] = {
        memberCount: clusterMembers.length,
        averageScores: averageScores
      };
    }

    res.json({
      message: 'Clustering completed successfully',
      clusters: clusters.map(c => ({
        id: c._id,
        clusterId: c.clusterId,
        name: c.name,
        description: c.description,
        memberCount: c.memberCount,
        characteristics: c.characteristics,
        trainingRecommendations: c.trainingRecommendations
      })),
      statistics: {
        totalAssessments: assessments.length,
        numberOfClusters: k,
        clusterStats
      }
    });
  } catch (error) {
    console.error('Clustering error:', error);
    res.status(500).json({ message: 'Server error during clustering analysis' });
  }
});

// @route   GET /api/analysis/clusters
// @desc    Get all clusters with their members
// @access  Private (Admin only)
router.get('/clusters', [auth, adminOnly], async (req, res) => {
  try {
    const clusters = await Cluster.find({ isActive: true }).sort({ clusterId: 1 });
    
    const clustersWithMembers = await Promise.all(
      clusters.map(async (cluster) => {
        const members = await Assessment.find({ clusterId: cluster._id })
          .populate('userId', 'firstName lastName username email')
          .select('userId totalScore averageScore completedAt');
        
        return {
          ...cluster.toObject(),
          members
        };
      })
    );

    res.json(clustersWithMembers);
  } catch (error) {
    console.error('Get clusters error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analysis/dashboard
// @desc    Get dashboard statistics and visualizations
// @access  Private (Admin only)
router.get('/dashboard', [auth, adminOnly], async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalTeachers = await User.countDocuments({ role: 'teacher', isActive: true });
    const totalAssessments = await Assessment.countDocuments({ isActive: true });
    const totalClusters = await Cluster.countDocuments({ isActive: true });

    // Get competency area statistics
    const assessments = await Assessment.find({ isActive: true });
    const competencyStats = {};

    const competencyAreas = [
      'Content Knowledge', 'Pedagogical Knowledge', 'ICT Integration',
      'Classroom Management', 'Assessment and Evaluation', 'Professional Development',
      'Community Engagement', 'Research and Innovation', 'Leadership and Management',
      'Cultural Sensitivity', 'Special Needs Education', 'Environmental Education',
      'Values Education'
    ];

    competencyAreas.forEach(area => {
      const scores = [];
      assessments.forEach(assessment => {
        const areaData = assessment.competencyAreas.find(a => a.area === area);
        if (areaData) {
          scores.push(areaData.rating);
        }
      });
      
      if (scores.length > 0) {
        competencyStats[area] = {
          average: scores.reduce((a, b) => a + b, 0) / scores.length,
          min: Math.min(...scores),
          max: Math.max(...scores),
          count: scores.length
        };
      }
    });

    // Get cluster distribution
    const clusters = await Cluster.find({ isActive: true });
    const clusterDistribution = clusters.map(cluster => ({
      name: cluster.name,
      memberCount: cluster.memberCount,
      percentage: totalAssessments > 0 ? (cluster.memberCount / totalAssessments) * 100 : 0
    }));

    res.json({
      overview: {
        totalUsers,
        totalTeachers,
        totalAssessments,
        totalClusters
      },
      competencyStats,
      clusterDistribution
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analysis/teacher/:id
// @desc    Get specific teacher's analysis and recommendations
// @access  Private (Admin only)
router.get('/teacher/:id', [auth, adminOnly], async (req, res) => {
  try {
    const teacher = await User.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const assessment = await Assessment.findOne({ 
      userId: req.params.id, 
      isActive: true 
    }).populate('clusterId');

    if (!assessment) {
      return res.status(404).json({ message: 'No assessment found for this teacher' });
    }

    res.json({
      teacher: {
        id: teacher._id,
        name: teacher.fullName,
        username: teacher.username,
        email: teacher.email
      },
      assessment: {
        id: assessment._id,
        totalScore: assessment.totalScore,
        averageScore: assessment.averageScore,
        competencyAreas: assessment.competencyAreas,
        completedAt: assessment.completedAt
      },
      cluster: assessment.clusterId ? {
        id: assessment.clusterId._id,
        name: assessment.clusterId.name,
        description: assessment.clusterId.description,
        trainingRecommendations: assessment.clusterId.trainingRecommendations
      } : null
    });
  } catch (error) {
    console.error('Get teacher analysis error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper functions
function generateClusterName(strengths, clusterId) {
  if (strengths.length === 0) {
    return `General Development Cluster ${clusterId + 1}`;
  }
  
  const topStrengths = strengths
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 2)
    .map(s => s.competencyArea);
  
  if (topStrengths.includes('ICT Integration')) {
    return 'ICT-Focused Educators';
  } else if (topStrengths.includes('Classroom Management')) {
    return 'Classroom Management Experts';
  } else if (topStrengths.includes('Community Engagement')) {
    return 'Community Engagement Leaders';
  } else if (topStrengths.includes('Leadership and Management')) {
    return 'Educational Leaders';
  } else {
    return `Specialized Cluster ${clusterId + 1}`;
  }
}

function generateClusterDescription(strengths, memberCount) {
  if (strengths.length === 0) {
    return `A diverse group of ${memberCount} educators with balanced competency profiles requiring comprehensive development.`;
  }
  
  const strengthNames = strengths.map(s => s.competencyArea).join(', ');
  return `A group of ${memberCount} educators with strong competencies in ${strengthNames}. Focus on advanced training and leadership opportunities.`;
}

function generateTrainingRecommendations(characteristics) {
  const recommendations = [];
  
  characteristics.forEach(char => {
    if (!char.strength && char.averageScore < 3.0) {
      recommendations.push({
        title: `Enhance ${char.competencyArea}`,
        description: `Comprehensive training program to improve ${char.competencyArea.toLowerCase()} skills`,
        priority: 'high',
        competencyAreas: [char.competencyArea]
      });
    } else if (!char.strength && char.averageScore < 4.0) {
      recommendations.push({
        title: `Develop ${char.competencyArea}`,
        description: `Intermediate training to strengthen ${char.competencyArea.toLowerCase()} capabilities`,
        priority: 'medium',
        competencyAreas: [char.competencyArea]
      });
    }
  });
  
  return recommendations;
}

module.exports = router;
