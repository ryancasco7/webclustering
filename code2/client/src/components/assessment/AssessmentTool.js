import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import LoadingSpinner from '../common/LoadingSpinner';

const AssessmentTool = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [assessmentTool, setAssessmentTool] = useState(null);
  const [responses, setResponses] = useState({});
  const [currentArea, setCurrentArea] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  const ratingScale = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent'
  };

  useEffect(() => {
    fetchAssessmentTool();
  }, []);

  const fetchAssessmentTool = async () => {
    try {
      const response = await axios.get('/api/assessment/tool');
      setAssessmentTool(response.data);
      
      // Initialize responses
      const initialResponses = {};
      competencyAreas.forEach(area => {
        initialResponses[area] = 0;
      });
      setResponses(initialResponses);
    } catch (error) {
      console.error('Error fetching assessment tool:', error);
      toast.error('Error loading assessment tool');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (area, rating) => {
    setResponses(prev => ({
      ...prev,
      [area]: rating
    }));
  };

  const handleNext = () => {
    if (currentArea < competencyAreas.length - 1) {
      setCurrentArea(currentArea + 1);
    }
  };

  const handlePrevious = () => {
    if (currentArea > 0) {
      setCurrentArea(currentArea - 1);
    }
  };

  const handleSubmit = async () => {
    // Check if all areas are rated
    const unratedAreas = competencyAreas.filter(area => !responses[area] || responses[area] === 0);
    
    if (unratedAreas.length > 0) {
      toast.error('Please rate all competency areas before submitting');
      return;
    }

    setSubmitting(true);

    try {
      const competencyAreasData = competencyAreas.map(area => ({
        area,
        rating: responses[area],
        description: `${area} competency rating`
      }));

      const response = await axios.post('/api/assessment/submit', {
        competencyAreas: competencyAreasData
      });

      toast.success('Assessment submitted successfully!');
      navigate('/results');
    } catch (error) {
      console.error('Error submitting assessment:', error);
      toast.error(error.response?.data?.message || 'Error submitting assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const getProgress = () => {
    const ratedAreas = competencyAreas.filter(area => responses[area] && responses[area] > 0).length;
    return (ratedAreas / competencyAreas.length) * 100;
  };

  if (loading) {
    return <LoadingSpinner text="Loading assessment tool..." />;
  }

  if (!assessmentTool) {
    return (
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body text-center">
                <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                <h4>Assessment Tool Not Available</h4>
                <p className="text-muted">
                  The assessment tool is currently not available. Please contact the administrator.
                </p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/teacher')}
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div className="col-md-3 col-lg-2 px-0">
            <div className="sidebar">
              <div className="p-3">
                <h5 className="text-white mb-4">
                  <i className="fas fa-graduation-cap me-2"></i>
                  BEED TNA
                </h5>
                <div className="text-center mb-4">
                  <div className="bg-white bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                    <i className="fas fa-user fa-2x"></i>
                  </div>
                  <h6 className="mt-2 mb-0">{user.firstName} {user.lastName}</h6>
                  <small className="text-white-50">Teacher</small>
                </div>
              </div>
              
              <nav className="nav flex-column px-3">
                <a className="nav-link" href="#dashboard" onClick={() => navigate('/teacher')}>
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </a>
                <a className="nav-link active" href="#assessment">
                  <i className="fas fa-clipboard-list me-2"></i>
                  Assessment Tool
                </a>
                <a className="nav-link" href="#results" onClick={() => navigate('/results')}>
                  <i className="fas fa-chart-line me-2"></i>
                  My Results
                </a>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-md-9 col-lg-10">
            <div className="main-content">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Training Needs Assessment</h2>
                <div className="text-muted">
                  <i className="fas fa-clipboard-list me-2"></i>
                  {assessmentTool.name} v{assessmentTool.version}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="card mb-4">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span>Progress: {Math.round(getProgress())}% Complete</span>
                    <span>{currentArea + 1} of {competencyAreas.length}</span>
                  </div>
                  <div className="progress" style={{ height: '10px' }}>
                    <div 
                      className="progress-bar" 
                      style={{ width: `${getProgress()}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Assessment Instructions */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="mb-0">
                    <i className="fas fa-info-circle me-2"></i>
                    Instructions
                  </h5>
                </div>
                <div className="card-body">
                  <p className="mb-0">
                    {assessmentTool.instructions || 
                      'Please rate your competency level for each area using the 5-point scale below. Be honest and accurate in your self-assessment.'}
                  </p>
                </div>
              </div>

              {/* Current Competency Area */}
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">
                    <i className="fas fa-star me-2"></i>
                    {competencyAreas[currentArea]}
                  </h5>
                </div>
                <div className="card-body">
                  <div className="mb-4">
                    <h6>Rate your competency level in {competencyAreas[currentArea].toLowerCase()}:</h6>
                  </div>

                  {/* Rating Scale */}
                  <div className="rating-scale">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <div
                        key={rating}
                        className={`rating-option ${responses[competencyAreas[currentArea]] === rating ? 'selected' : ''}`}
                        onClick={() => handleRatingChange(competencyAreas[currentArea], rating)}
                      >
                        <div className="rating-circle">
                          {rating}
                        </div>
                        <small>{ratingScale[rating]}</small>
                      </div>
                    ))}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="d-flex justify-content-between mt-4">
                    <button
                      className="btn btn-outline-primary"
                      onClick={handlePrevious}
                      disabled={currentArea === 0}
                    >
                      <i className="fas fa-arrow-left me-2"></i>
                      Previous
                    </button>

                    {currentArea === competencyAreas.length - 1 ? (
                      <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={submitting || !responses[competencyAreas[currentArea]]}
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-check me-2"></i>
                            Submit Assessment
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary"
                        onClick={handleNext}
                        disabled={!responses[competencyAreas[currentArea]]}
                      >
                        Next
                        <i className="fas fa-arrow-right ms-2"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Competency Areas Overview */}
              <div className="card mt-4">
                <div className="card-header">
                  <h5 className="mb-0">
                    <i className="fas fa-list me-2"></i>
                    Competency Areas Overview
                  </h5>
                </div>
                <div className="card-body">
                  <div className="row">
                    {competencyAreas.map((area, index) => (
                      <div key={index} className="col-md-6 col-lg-4 mb-2">
                        <div className={`d-flex align-items-center p-2 rounded ${index === currentArea ? 'bg-primary text-white' : responses[area] ? 'bg-success text-white' : 'bg-light'}`}>
                          <i className={`fas ${responses[area] ? 'fa-check-circle' : index === currentArea ? 'fa-play-circle' : 'fa-circle'} me-2`}></i>
                          <span className="small">{area}</span>
                          {responses[area] && (
                            <span className="ms-auto small">{responses[area]}/5</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentTool;
