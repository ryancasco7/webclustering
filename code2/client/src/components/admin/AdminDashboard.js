import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import LoadingSpinner from '../common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [clusters, setClusters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchClusters();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/analysis/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchClusters = async () => {
    try {
      const response = await axios.get('/api/analysis/clusters');
      setClusters(response.data);
    } catch (error) {
      console.error('Error fetching clusters:', error);
    }
  };

  const handleSearch = async (term) => {
    if (term.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const response = await axios.get(`/api/admin/users?search=${term}&limit=5`);
      setSearchResults(response.data.users);
      setShowSearchResults(true);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    handleSearch(term);
  };

  const handleUserSelect = (selectedUser) => {
    setSearchTerm(selectedUser.firstName + ' ' + selectedUser.lastName);
    setShowSearchResults(false);
    // Navigate to user analysis or show user details
    navigate(`/admin/teacher/${selectedUser._id}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const runClustering = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/analysis/run-clustering', { k: 3 });
      toast.success('Clustering analysis completed successfully!');
      fetchClusters();
      fetchDashboardData();
    } catch (error) {
      console.error('Error running clustering:', error);
      toast.error(error.response?.data?.message || 'Error running clustering analysis');
    } finally {
      setLoading(false);
    }
  };

  const prepareClusterChartData = () => {
    return clusters.map(cluster => ({
      name: cluster.name,
      members: cluster.memberCount,
      percentage: cluster.memberCount > 0 ? (cluster.memberCount / dashboardData?.overview?.totalAssessments) * 100 : 0
    }));
  };

  const prepareCompetencyChartData = () => {
    if (!dashboardData?.competencyStats) return [];
    
    return Object.entries(dashboardData.competencyStats).map(([name, stats]) => ({
      name: name.length > 15 ? name.substring(0, 15) + '...' : name,
      fullName: name,
      average: Math.round(stats.average * 10) / 10,
      count: stats.count
    }));
  };

  if (loading && !dashboardData) {
    return <LoadingSpinner text="Loading admin dashboard..." />;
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
                  BEED TNA Admin
                </h5>
                <div className="text-center mb-4">
                  <div className="bg-white bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{width: '60px', height: '60px'}}>
                    <i className="fas fa-user-shield fa-2x"></i>
                  </div>
                  <h6 className="mt-2 mb-0">{user.firstName} {user.lastName}</h6>
                  <small className="text-white-50">Administrator</small>
                </div>
              </div>
              
              <nav className="nav flex-column px-3">
                <a className="nav-link active" href="#dashboard">
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Dashboard
                </a>
                <a className="nav-link" href="#users">
                  <i className="fas fa-users me-2"></i>
                  Manage Users
                </a>
                <a className="nav-link" href="#assessments">
                  <i className="fas fa-clipboard-list me-2"></i>
                  Assessments
                </a>
                <a className="nav-link" href="#analysis">
                  <i className="fas fa-chart-line me-2"></i>
                  Analysis
                </a>
                <a className="nav-link" href="#clusters">
                  <i className="fas fa-project-diagram me-2"></i>
                  Clusters
                </a>
                <a className="nav-link" href="#tools">
                  <i className="fas fa-tools me-2"></i>
                  Tools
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
                <h2>Admin Dashboard</h2>
                <div className="text-muted">
                  <i className="fas fa-calendar me-2"></i>
                  {new Date().toLocaleDateString()}
                </div>
              </div>

              {/* Search Bar */}
              <div className="search-container mb-4">
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search teachers by name or username..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                </div>
                {showSearchResults && searchResults.length > 0 && (
                  <div className="search-results">
                    {searchResults.map(user => (
                      <div
                        key={user._id}
                        className="search-result-item"
                        onClick={() => handleUserSelect(user)}
                      >
                        <div className="d-flex justify-content-between">
                          <span>{user.firstName} {user.lastName}</span>
                          <small className="text-muted">{user.username}</small>
                        </div>
                        <small className="text-muted">{user.email}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Overview Cards */}
              {dashboardData && (
                <div className="row mb-4">
                  <div className="col-md-3">
                    <div className="stat-card">
                      <div className="stat-number">{dashboardData.overview.totalUsers}</div>
                      <div className="stat-label">Total Users</div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="stat-card">
                      <div className="stat-number">{dashboardData.overview.totalTeachers}</div>
                      <div className="stat-label">Teachers</div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="stat-card">
                      <div className="stat-number">{dashboardData.overview.totalAssessments}</div>
                      <div className="stat-label">Assessments</div>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="stat-card">
                      <div className="stat-number">{dashboardData.overview.totalClusters}</div>
                      <div className="stat-label">Clusters</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Charts Row */}
              <div className="row mb-4">
                <div className="col-lg-8">
                  <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">
                        <i className="fas fa-chart-bar me-2"></i>
                        Competency Areas Performance
                      </h5>
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={runClustering}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Running...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-play me-2"></i>
                            Run Clustering
                          </>
                        )}
                      </button>
                    </div>
                    <div className="card-body">
                      {dashboardData?.competencyStats && (
                        <ResponsiveContainer width="100%" height={400}>
                          <BarChart data={prepareCompetencyChartData()}>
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
                                `${value}/5`,
                                props.payload.fullName
                              ]}
                            />
                            <Bar dataKey="average" fill="#667eea" />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-project-diagram me-2"></i>
                        Cluster Distribution
                      </h5>
                    </div>
                    <div className="card-body">
                      {clusters.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={prepareClusterChartData()}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="members"
                            >
                              {prepareClusterChartData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={`hsl(${index * 60}, 70%, 50%)`} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center text-muted">
                          <i className="fas fa-project-diagram fa-3x mb-3"></i>
                          <p>No clusters available. Run clustering analysis to see results.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Clusters Overview */}
              <div className="row">
                <div className="col-12">
                  <div className="card">
                    <div className="card-header">
                      <h5 className="mb-0">
                        <i className="fas fa-users me-2"></i>
                        Teacher Clusters
                      </h5>
                    </div>
                    <div className="card-body">
                      {clusters.length > 0 ? (
                        <div className="row">
                          {clusters.map((cluster, index) => (
                            <div key={cluster._id} className="col-md-6 col-lg-4 mb-3">
                              <div className="cluster-card">
                                <h6 className="text-primary">{cluster.name}</h6>
                                <p className="small text-muted mb-2">{cluster.description}</p>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="badge bg-primary">{cluster.memberCount} members</span>
                                  <span className="small text-muted">
                                    {((cluster.memberCount / dashboardData?.overview?.totalAssessments) * 100).toFixed(1)}%
                                  </span>
                                </div>
                                
                                {cluster.characteristics && cluster.characteristics.length > 0 && (
                                  <div>
                                    <h6 className="small">Key Characteristics:</h6>
                                    <ul className="small mb-2">
                                      {cluster.characteristics
                                        .filter(char => char.strength)
                                        .slice(0, 3)
                                        .map((char, charIndex) => (
                                          <li key={charIndex}>{char.competencyArea}</li>
                                        ))}
                                    </ul>
                                  </div>
                                )}
                                
                                {cluster.trainingRecommendations && cluster.trainingRecommendations.length > 0 && (
                                  <div>
                                    <h6 className="small">Training Focus:</h6>
                                    <ul className="small">
                                      {cluster.trainingRecommendations.slice(0, 2).map((rec, recIndex) => (
                                        <li key={recIndex}>{rec.title}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-muted py-4">
                          <i className="fas fa-project-diagram fa-3x mb-3"></i>
                          <h5>No Clusters Available</h5>
                          <p>Run clustering analysis to group teachers based on their competency profiles.</p>
                          <button 
                            className="btn btn-primary"
                            onClick={runClustering}
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Running Analysis...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-play me-2"></i>
                                Run Clustering Analysis
                              </>
                            )}
                          </button>
                        </div>
                      )}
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

export default AdminDashboard;
