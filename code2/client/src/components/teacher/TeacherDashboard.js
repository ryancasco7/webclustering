import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import LoadingSpinner from '../common/LoadingSpinner';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessmentResults();
  }, []);

  const fetchAssessmentResults = async () => {
    try {
      const response = await axios.get('/api/assessment/my-results');
      setAssessment(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        // No assessment found, user needs to take assessment
        setAssessment(null);
      } else {
        console.error('Error fetching assessment results:', error);
        toast.error('Error loading assessment results');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTakeAssessment = () => {
    navigate('/assessment');
  };

  const handleViewResults = () => {
    navigate('/results');
  };

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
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
                <a className="nav-link active" href="#dashboard">
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </a>
                <a className="nav-link" href="#assessment" onClick={handleTakeAssessment}>
                  <i className="fas fa-clipboard-list me-2"></i>
                  Assessment Tool
                </a>
                <a className="nav-link" href="#results" onClick={handleViewResults}>
                  <i className="fas fa-chart-line me-2"></i>
                  My Results
                </a>
                <hr className="text-white-50" />
                <a className="nav-link" href="#logout" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Logout
                </a>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-md-9 col-lg-10">
            <div className="main-content">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Welcome back, {user.firstName}!</h2>
                <div className="text-muted">
                  <i className="fas fa-calendar me-2"></i>
                  {new Date().toLocaleDateString()}
                </div>
              </div>

              {/* Status Cards */}
              <div className="row mb-4">
                <div className="col-md-6 col-lg-4">
                  <div className="stat-card">
                    <div className="stat-number">
                      {assessment ? '✓' : '!'}
                    </div>
                    <div className="stat-label">
                      {assessment ? 'Assessment Completed' : 'Assessment Pending'}
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 col-lg-4">
                  <div className="stat-card">
                    <div className="stat-number">
                      {assessment ? Math.round(assessment.averageScore * 10) / 10 : '--'}
                    </div>
                    <div className="stat-label">
                      Average Score
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6 col-lg-4">
                  <div className="stat-card">
                    <div className="stat-number">
                      {assessment ? assessment.competencyAreas.length : '--'}
                    </div>
                    <div className="stat-label">
                      Competency Areas
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="row">
                <div className="col-lg-8">
                  {assessment ? (
                    <div className="card">
                      <div className="card-header">
                        <h5 className="mb-0">
                          <i className="fas fa-chart-pie me-2"></i>
                          Your Assessment Results
                        </h5>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <h6>Overall Performance</h6>
                            <div className="mb-3">
                              <div className="d-flex justify-content-between">
                                <span>Total Score:</span>
                                <span className="fw-bold">{assessment.totalScore}</span>
                              </div>
                              <div className="d-flex justify-content-between">
                                <span>Average Score:</span>
                                <span className="fw-bold">{Math.round(assessment.averageScore * 10) / 10}/5.0</span>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <h6>Assessment Details</h6>
                            <div className="mb-3">
                              <div className="d-flex justify-content-between">
                                <span>Completed:</span>
                                <span>{new Date(assessment.completedAt).toLocaleDateString()}</span>
                              </div>
                              <div className="d-flex justify-content-between">
                                <span>Version:</span>
                                <span>{assessment.assessmentVersion}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <h6>Competency Areas Performance</h6>
                          {assessment.competencyAreas.map((area, index) => (
                            <div key={index} className="mb-2">
                              <div className="d-flex justify-content-between mb-1">
                                <span>{area.area}</span>
                                <span>{area.rating}/5</span>
                              </div>
                              <div className="competency-bar">
                                <div 
                                  className="competency-fill" 
                                  style={{ width: `${(area.rating / 5) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-4">
                          <button 
                            className="btn btn-primary"
                            onClick={handleViewResults}
                          >
                            <i className="fas fa-eye me-2"></i>
                            View Detailed Results
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="card">
                      <div className="card-header">
                        <h5 className="mb-0">
                          <i className="fas fa-clipboard-list me-2"></i>
                          Complete Your Assessment
                        </h5>
                      </div>
                      <div className="card-body text-center">
                        <div className="mb-4">
                          <i className="fas fa-clipboard-list fa-4x text-muted mb-3"></i>
                          <h4>Ready to Start Your Assessment?</h4>
                          <p className="text-muted">
                            Complete the Training Needs Assessment to get personalized recommendations 
                            for your professional development.
                          </p>
                        </div>
                        
                        <button 
                          className="btn btn-primary btn-lg"
                          onClick={handleTakeAssessment}
                        >
                          <i className="fas fa-play me-2"></i>
                          Start Assessment
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="col-lg-4">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-info-circle me-2"></i>
                        Quick Info
                      </h5>
                    </div>
                    <div className="card-body">
                      <h6>About the Assessment</h6>
                      <p className="small text-muted">
                        The BEED Training Needs Assessment evaluates 13 competency areas 
                        using a 5-point scale to identify your professional development needs.
                      </p>
                      
                      <h6 className="mt-3">Competency Areas</h6>
                      <ul className="small text-muted">
                        <li>Content Knowledge</li>
                        <li>Pedagogical Knowledge</li>
                        <li>ICT Integration</li>
                        <li>Classroom Management</li>
                        <li>Assessment & Evaluation</li>
                        <li>Professional Development</li>
                        <li>Community Engagement</li>
                        <li>Research & Innovation</li>
                        <li>Leadership & Management</li>
                        <li>Cultural Sensitivity</li>
                        <li>Special Needs Education</li>
                        <li>Environmental Education</li>
                        <li>Values Education</li>
                      </ul>
                    </div>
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

export default TeacherDashboard;
