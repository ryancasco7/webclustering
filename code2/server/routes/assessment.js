const express = require('express');
const { body, validationResult } = require('express-validator');
const Assessment = require('../models/Assessment');
const AssessmentTool = require('../models/AssessmentTool');
const { auth, teacherOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/assessment/tool
// @desc    Get active assessment tool
// @access  Private
router.get('/tool', auth, async (req, res) => {
  try {
    const tool = await AssessmentTool.findOne({ isActive: true });
    
    if (!tool) {
      return res.status(404).json({ message: 'No active assessment tool found' });
    }

    res.json(tool);
  } catch (error) {
    console.error('Get assessment tool error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/assessment/submit
// @desc    Submit assessment responses
// @access  Private (Teacher only)
router.post('/submit', [
  auth,
  teacherOnly,
  body('competencyAreas').isArray({ min: 1 }).withMessage('Competency areas are required'),
  body('competencyAreas.*.area').notEmpty().withMessage('Area is required'),
  body('competencyAreas.*.rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { competencyAreas } = req.body;

    // Check if user already has an active assessment
    const existingAssessment = await Assessment.findOne({
      userId: req.user._id,
      isActive: true
    });

    if (existingAssessment) {
      return res.status(400).json({ 
        message: 'You have already completed an assessment. Please contact administrator to reset.' 
      });
    }

    // Calculate scores
    const totalScore = competencyAreas.reduce((sum, area) => sum + area.rating, 0);
    const averageScore = totalScore / competencyAreas.length;

    // Create new assessment
    const assessment = new Assessment({
      userId: req.user._id,
      competencyAreas,
      totalScore,
      averageScore
    });

    await assessment.save();

    // TODO: Run clustering analysis and assign cluster
    // This will be implemented in the analysis module

    res.status(201).json({
      message: 'Assessment submitted successfully',
      assessment: {
        id: assessment._id,
        totalScore: assessment.totalScore,
        averageScore: assessment.averageScore,
        completedAt: assessment.completedAt
      }
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    res.status(500).json({ message: 'Server error during assessment submission' });
  }
});

// @route   GET /api/assessment/my-results
// @desc    Get current user's assessment results
// @access  Private (Teacher only)
router.get('/my-results', [auth, teacherOnly], async (req, res) => {
  try {
    const assessment = await Assessment.findOne({
      userId: req.user._id,
      isActive: true
    }).populate('clusterId');

    if (!assessment) {
      return res.status(404).json({ message: 'No assessment found. Please complete the assessment first.' });
    }

    res.json(assessment);
  } catch (error) {
    console.error('Get assessment results error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/assessment/history
// @desc    Get user's assessment history
// @access  Private (Teacher only)
router.get('/history', [auth, teacherOnly], async (req, res) => {
  try {
    const assessments = await Assessment.find({
      userId: req.user._id
    }).sort({ completedAt: -1 });

    res.json(assessments);
  } catch (error) {
    console.error('Get assessment history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
