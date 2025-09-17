const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Assessment = require('../models/Assessment');
const AssessmentTool = require('../models/AssessmentTool');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files are allowed'), false);
    }
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with search functionality
// @access  Private (Admin only)
router.get('/users', [auth, adminOnly], async (req, res) => {
  try {
    const { search, role, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/assessments
// @desc    Get all assessments
// @access  Private (Admin only)
router.get('/assessments', [auth, adminOnly], async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (search) {
      const users = await User.find({
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      query.userId = { $in: users.map(user => user._id) };
    }

    const assessments = await Assessment.find(query)
      .populate('userId', 'firstName lastName username email')
      .populate('clusterId')
      .sort({ completedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Assessment.countDocuments(query);

    res.json({
      assessments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/assessment-tool
// @desc    Create or update assessment tool
// @access  Private (Admin only)
router.post('/assessment-tool', [
  auth,
  adminOnly,
  body('name').notEmpty().withMessage('Tool name is required'),
  body('version').notEmpty().withMessage('Version is required'),
  body('competencyAreas').isArray({ min: 1 }).withMessage('At least one competency area is required'),
  body('instructions').notEmpty().withMessage('Instructions are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, version, description, competencyAreas, instructions, ratingScale } = req.body;

    // Deactivate current active tool
    await AssessmentTool.updateMany({ isActive: true }, { isActive: false });

    // Create new tool
    const tool = new AssessmentTool({
      name,
      version,
      description,
      competencyAreas,
      instructions,
      ratingScale: ratingScale || {
        min: 1,
        max: 5,
        labels: {
          1: 'Poor',
          2: 'Fair',
          3: 'Good',
          4: 'Very Good',
          5: 'Excellent'
        }
      },
      createdBy: req.user._id
    });

    await tool.save();

    res.status(201).json({
      message: 'Assessment tool created successfully',
      tool
    });
  } catch (error) {
    console.error('Create assessment tool error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/upload-dataset
// @desc    Upload and process Excel dataset
// @access  Private (Admin only)
router.post('/upload-dataset', [auth, adminOnly, upload.single('file')], async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Parse Excel file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      return res.status(400).json({ message: 'Empty dataset' });
    }

    // Process data and create assessments
    const processedData = [];
    
    for (const row of data) {
      // Extract competency areas from the row
      // This will depend on the Excel structure
      const competencyAreas = [];
      
      // Example structure - adjust based on actual Excel format
      const competencyFields = [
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

      competencyFields.forEach(field => {
        if (row[field] !== undefined) {
          competencyAreas.push({
            area: field,
            rating: parseInt(row[field]) || 1,
            description: `${field} competency rating`
          });
        }
      });

      if (competencyAreas.length > 0) {
        const totalScore = competencyAreas.reduce((sum, area) => sum + area.rating, 0);
        const averageScore = totalScore / competencyAreas.length;

        processedData.push({
          competencyAreas,
          totalScore,
          averageScore,
          source: 'uploaded_dataset'
        });
      }
    }

    res.json({
      message: 'Dataset processed successfully',
      recordCount: processedData.length,
      data: processedData.slice(0, 5) // Return first 5 records as sample
    });
  } catch (error) {
    console.error('Upload dataset error:', error);
    res.status(500).json({ message: 'Server error during dataset processing' });
  }
});

// @route   DELETE /api/admin/assessment/:id
// @desc    Delete an assessment
// @access  Private (Admin only)
router.delete('/assessment/:id', [auth, adminOnly], async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }

    await Assessment.findByIdAndDelete(req.params.id);

    res.json({ message: 'Assessment deleted successfully' });
  } catch (error) {
    console.error('Delete assessment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/user/:id/toggle-status
// @desc    Toggle user active status
// @access  Private (Admin only)
router.put('/user/:id/toggle-status', [auth, adminOnly], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        id: user._id,
        username: user.username,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
