const mongoose = require('mongoose');
const AssessmentTool = require('../models/AssessmentTool');
require('dotenv').config();

const competencyAreas = [
  {
    area: 'Content Knowledge',
    description: 'Mastery of subject matter content and pedagogical content knowledge',
    questions: [
      {
        question: 'How would you rate your knowledge of the core subjects you teach?',
        options: [
          { value: 1, text: 'Poor - Limited knowledge' },
          { value: 2, text: 'Fair - Basic understanding' },
          { value: 3, text: 'Good - Adequate knowledge' },
          { value: 4, text: 'Very Good - Strong knowledge' },
          { value: 5, text: 'Excellent - Expert level' }
        ]
      }
    ]
  },
  {
    area: 'Pedagogical Knowledge',
    description: 'Understanding of teaching methods and learning processes',
    questions: [
      {
        question: 'How would you rate your ability to design effective learning experiences?',
        options: [
          { value: 1, text: 'Poor - Limited pedagogical knowledge' },
          { value: 2, text: 'Fair - Basic understanding' },
          { value: 3, text: 'Good - Adequate skills' },
          { value: 4, text: 'Very Good - Strong pedagogical skills' },
          { value: 5, text: 'Excellent - Expert level' }
        ]
      }
    ]
  },
  {
    area: 'ICT Integration',
    description: 'Use of information and communication technology in teaching',
    questions: [
      {
        question: 'How would you rate your ability to integrate technology in your teaching?',
        options: [
          { value: 1, text: 'Poor - No ICT skills' },
          { value: 2, text: 'Fair - Basic ICT knowledge' },
          { value: 3, text: 'Good - Moderate ICT integration' },
          { value: 4, text: 'Very Good - Effective ICT use' },
          { value: 5, text: 'Excellent - Advanced ICT integration' }
        ]
      }
    ]
  },
  {
    area: 'Classroom Management',
    description: 'Skills in managing classroom environment and student behavior',
    questions: [
      {
        question: 'How would you rate your classroom management skills?',
        options: [
          { value: 1, text: 'Poor - Struggles with management' },
          { value: 2, text: 'Fair - Basic management skills' },
          { value: 3, text: 'Good - Adequate management' },
          { value: 4, text: 'Very Good - Effective management' },
          { value: 5, text: 'Excellent - Outstanding management' }
        ]
      }
    ]
  },
  {
    area: 'Assessment and Evaluation',
    description: 'Skills in assessing student learning and providing feedback',
    questions: [
      {
        question: 'How would you rate your assessment and evaluation skills?',
        options: [
          { value: 1, text: 'Poor - Limited assessment skills' },
          { value: 2, text: 'Fair - Basic assessment knowledge' },
          { value: 3, text: 'Good - Adequate assessment skills' },
          { value: 4, text: 'Very Good - Effective assessment' },
          { value: 5, text: 'Excellent - Advanced assessment skills' }
        ]
      }
    ]
  },
  {
    area: 'Professional Development',
    description: 'Commitment to continuous learning and professional growth',
    questions: [
      {
        question: 'How would you rate your engagement in professional development?',
        options: [
          { value: 1, text: 'Poor - No professional development' },
          { value: 2, text: 'Fair - Minimal engagement' },
          { value: 3, text: 'Good - Regular participation' },
          { value: 4, text: 'Very Good - Active engagement' },
          { value: 5, text: 'Excellent - Leadership in PD' }
        ]
      }
    ]
  },
  {
    area: 'Community Engagement',
    description: 'Involvement with the community and stakeholders',
    questions: [
      {
        question: 'How would you rate your community engagement skills?',
        options: [
          { value: 1, text: 'Poor - No community involvement' },
          { value: 2, text: 'Fair - Limited engagement' },
          { value: 3, text: 'Good - Regular involvement' },
          { value: 4, text: 'Very Good - Active engagement' },
          { value: 5, text: 'Excellent - Community leadership' }
        ]
      }
    ]
  },
  {
    area: 'Research and Innovation',
    description: 'Engagement in educational research and innovation',
    questions: [
      {
        question: 'How would you rate your research and innovation skills?',
        options: [
          { value: 1, text: 'Poor - No research involvement' },
          { value: 2, text: 'Fair - Basic research knowledge' },
          { value: 3, text: 'Good - Some research activity' },
          { value: 4, text: 'Very Good - Active research' },
          { value: 5, text: 'Excellent - Research leadership' }
        ]
      }
    ]
  },
  {
    area: 'Leadership and Management',
    description: 'Leadership skills and ability to manage educational programs',
    questions: [
      {
        question: 'How would you rate your leadership and management skills?',
        options: [
          { value: 1, text: 'Poor - No leadership experience' },
          { value: 2, text: 'Fair - Basic leadership skills' },
          { value: 3, text: 'Good - Adequate leadership' },
          { value: 4, text: 'Very Good - Strong leadership' },
          { value: 5, text: 'Excellent - Outstanding leadership' }
        ]
      }
    ]
  },
  {
    area: 'Cultural Sensitivity',
    description: 'Awareness and respect for cultural diversity',
    questions: [
      {
        question: 'How would you rate your cultural sensitivity and awareness?',
        options: [
          { value: 1, text: 'Poor - Limited cultural awareness' },
          { value: 2, text: 'Fair - Basic cultural understanding' },
          { value: 3, text: 'Good - Adequate cultural sensitivity' },
          { value: 4, text: 'Very Good - Strong cultural awareness' },
          { value: 5, text: 'Excellent - Cultural competence' }
        ]
      }
    ]
  },
  {
    area: 'Special Needs Education',
    description: 'Skills in teaching students with special needs',
    questions: [
      {
        question: 'How would you rate your special needs education skills?',
        options: [
          { value: 1, text: 'Poor - No special needs training' },
          { value: 2, text: 'Fair - Basic understanding' },
          { value: 3, text: 'Good - Some special needs skills' },
          { value: 4, text: 'Very Good - Effective special needs teaching' },
          { value: 5, text: 'Excellent - Special needs expertise' }
        ]
      }
    ]
  },
  {
    area: 'Environmental Education',
    description: 'Integration of environmental concepts in teaching',
    questions: [
      {
        question: 'How would you rate your environmental education skills?',
        options: [
          { value: 1, text: 'Poor - No environmental focus' },
          { value: 2, text: 'Fair - Basic environmental awareness' },
          { value: 3, text: 'Good - Some environmental integration' },
          { value: 4, text: 'Very Good - Effective environmental teaching' },
          { value: 5, text: 'Excellent - Environmental education leadership' }
        ]
      }
    ]
  },
  {
    area: 'Values Education',
    description: 'Integration of values and character education',
    questions: [
      {
        question: 'How would you rate your values education skills?',
        options: [
          { value: 1, text: 'Poor - No values integration' },
          { value: 2, text: 'Fair - Basic values awareness' },
          { value: 3, text: 'Good - Some values integration' },
          { value: 4, text: 'Very Good - Effective values teaching' },
          { value: 5, text: 'Excellent - Values education expertise' }
        ]
      }
    ]
  }
];

async function initializeAssessmentTool() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/beed-tna-system');
    console.log('Connected to MongoDB');

    // Deactivate existing tools
    await AssessmentTool.updateMany({ isActive: true }, { isActive: false });
    console.log('Deactivated existing assessment tools');

    // Create new assessment tool
    const assessmentTool = new AssessmentTool({
      name: 'BEED Training Needs Assessment',
      version: '1.0',
      description: 'Comprehensive assessment tool for BEED teachers covering 13 competency areas',
      competencyAreas: competencyAreas,
      instructions: 'Please rate your competency level for each area using the 5-point scale. Be honest and accurate in your self-assessment to ensure the most effective training recommendations.',
      ratingScale: {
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
      isActive: true,
      createdBy: new mongoose.Types.ObjectId() // Placeholder - will be updated when admin creates account
    });

    await assessmentTool.save();
    console.log('Assessment tool created successfully:', assessmentTool.name);

    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');

  } catch (error) {
    console.error('Error initializing assessment tool:', error);
    process.exit(1);
  }
}

// Run the initialization
initializeAssessmentTool();
