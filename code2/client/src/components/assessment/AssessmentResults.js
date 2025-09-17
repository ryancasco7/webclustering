import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import LoadingSpinner from '../common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AssessmentResults = () => {
  const { user } = useAuth();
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
        toast.error('No assessment found. Please complete the assessment first.');
        navigate('/assessment');
      } else {
        console.error('Error fetching assessment results:', error);
        toast.error('Error loading assessment results');
      }
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 4) return '#28a745'; // Green
    if (score >= 3) return '#ffc107'; // Yellow
    if (score >= 2) return '#fd7e14'; // Orange
    return '#dc3545'; // Red
  };

  const getScoreLabel = (score) => {
    if (score >= 4.5) return 'Excellent';
    if (score >= 3.5) return 'Very Good';
    if (score >= 2.5) return 'Good';
    if (score >= 1.5) return 'Fair';
    return 'Poor';
  };

  const prepareChartData = () => {
    if (!assessment) return [];
    
    return assessment.competencyAreas.map(area => ({
      name: area.area.length > 15 ? area.area.substring(0, 15) + '...' : area.area,
      fullName: area.area,
      score: area.rating,
      color: getScoreColor(area.rating)
    }));
  };

  const preparePieData = () => {
    if (!assessment) return [];
    
    const scoreRanges = {
      'Excellent (4.5-5.0)': 0,
      'Very Good (3.5-4.4)': 0,
      'Good (2.5-3.4)': 0,
      'Fair (1.5-2.4)': 0,
      'Poor (1.0-1.4)': 0
    };

    assessment.competencyAreas.forEach(area => {
      if (area.rating >= 4.5) scoreRanges['Excellent (4.5-5.0)']++;
      else if (area.rating >= 3.5) scoreRanges['Very Good (3.5-4.4)']++;
      else if (area.rating >= 2.5) scoreRanges['Good (2.5-3.4)']++;
      else if (area.rating >= 1.5) scoreRanges['Fair (1.5-2.4)']++;
      else scoreRanges['Poor (1.0-1.4)']++;
    });

    return Object.entries(scoreRanges).map(([name, value]) => ({
      name,
      value,
      color: getScoreColor(name.includes('Excellent') ? 5 : name.includes('Very Good') ? 4 : name.includes('Good') ? 3 : name.includes('Fair') ? 2 : 1)
    }));
  };

  if (loading) {
    return <LoadingSpinner text="Loading your results..." />;
  }

  if (!assessment) {
    return (
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body text-center">
                <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                <h4>No Assessment Found</h4>
                <p className="text-muted">
                  You haven't completed any assessment yet. Please complete the assessment first.
                </p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/assessment')}
                >
                  Take Assessment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const chartData = prepareChartData();
  const pieData = preparePieData();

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
                <a className="nav-link" href="#assessment" onClick={() => navigate('/assessment')}>
                  <i className="fas fa-clipboard-list me-2"></i>
                  Assessment Tool
                </a>
                <a className="nav-link active" href="#results">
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
                <h2>Assessment Results</h2>
                <div className="text-muted">
                  <i className="fas fa-calendar me-2"></i>
                  Completed: {new Date(assessment.completedAt).toLocaleDateString()}
                </div>
              </div>

              {/* Overall Performance Cards */}
              <div className="row mb-4">
                <div className="col-md-3">
                  <div className="stat-card">
                    <div className="stat-number">{assessment.totalScore}</div>
                    <div className="stat-label">Total Score</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="stat-card">
                    <div className="stat-number">{Math.round(assessment.averageScore * 10) / 10}</div>
                    <div className="stat-label">Average Score</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="stat-card">
                    <div className="stat-number">{getScoreLabel(assessment.averageScore)}</div>
                    <div className="stat-label">Overall Rating</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="stat-card">
                    <div className="stat-number">{assessment.competencyAreas.length}</div>
                    <div className="stat-label">Areas Assessed</div>
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="row mb-4">
                <div className="col-lg-8">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-chart-bar me-2"></i>
                        Competency Areas Performance
                      </h5>
                    </div>
                    <div className="card-body">
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="name" 
                            angle={-45}
                            textAnchor="end"
                            height={100}
                          />
                          <YAxis domain={[0, 5]} />
                          <Tooltip 
                            formatter={(value, name, props) => [
                              `${value}/5 - ${getScoreLabel(value)}`,
                              props.payload.fullName
                            ]}
                          />
                          <Bar dataKey="score" fill="#667eea" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-chart-pie me-2"></i>
                        Score Distribution
                      </h5>
                    </div>
                    <div className="card-body">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="mt-3">
                        {pieData.map((item, index) => (
                          <div key={index} className="d-flex align-items-center mb-1">
                            <div 
                              className="me-2" 
                              style={{
                                width: '12px', 
                                height: '12px', 
                                backgroundColor: item.color,
                                borderRadius: '2px'
                              }}
                            ></div>
                            <small>{item.name}: {item.value}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Results */}
              <div className="row">
                <div className="col-lg-8">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-list me-2"></i>
                        Detailed Competency Analysis
                      </h5>
                    </div>
                    <div className="card-body">
                      {assessment.competencyAreas.map((area, index) => (
                        <div key={index} className="mb-4">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <h6 className="mb-0">{area.area}</h6>
                            <div className="d-flex align-items-center">
                              <span className="me-2">{area.rating}/5</span>
                              <span 
                                className="badge"
                                style={{ 
                                  backgroundColor: getScoreColor(area.rating),
                                  color: 'white'
                                }}
                              >
                                {getScoreLabel(area.rating)}
                              </span>
                            </div>
                          </div>
                          <div className="competency-bar">
                            <div 
                              className="competency-fill" 
                              style={{ 
                                width: `${(area.rating / 5) * 100}%`,
                                backgroundColor: getScoreColor(area.rating)
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="col-lg-4">
                  {/* Cluster Information */}
                  {assessment.clusterId && (
                    <div className="card mb-4">
                      <div className="card-header">
                        <h5 className="mb-0">
                          <i className="fas fa-users me-2"></i>
                          Your Cluster
                        </h5>
                      </div>
                      <div className="card-body">
                        <h6>{assessment.clusterId.name}</h6>
                        <p className="small text-muted mb-3">
                          {assessment.clusterId.description}
                        </p>
                        
                        {assessment.clusterId.trainingRecommendations && 
                         assessment.clusterId.trainingRecommendations.length > 0 && (
                          <div>
                            <h6>Recommended Training:</h6>
                            <ul className="small">
                              {assessment.clusterId.trainingRecommendations.map((rec, index) => (
                                <li key={index}>{rec.title}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Recommendations */}
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-lightbulb me-2"></i>
                        Recommendations
                      </h5>
                    </div>
                    <div className="card-body">
                      <h6>Areas for Improvement:</h6>
                      <ul className="small">
                        {assessment.competencyAreas
                          .filter(area => area.rating < 3)
                          .map((area, index) => (
                            <li key={index}>
                              <strong>{area.area}</strong> - Focus on developing this competency
                            </li>
                          ))}
                      </ul>
                      
                      <h6 className="mt-3">Strengths:</h6>
                      <ul className="small">
                        {assessment.competencyAreas
                          .filter(area => area.rating >= 4)
                          .map((area, index) => (
                            <li key={index}>
                              <strong>{area.area}</strong> - Continue building on this strength
                            </li>
                          ))}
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

export default AssessmentResults;
