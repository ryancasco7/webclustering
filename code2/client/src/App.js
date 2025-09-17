import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import AssessmentTool from './components/assessment/AssessmentTool';
import AssessmentResults from './components/assessment/AssessmentResults';
import LoadingSpinner from './components/common/LoadingSpinner';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherDashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['administrator']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/assessment"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <AssessmentTool />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/results"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <AssessmentResults />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.role === 'administrator' ? '/admin' : '/teacher'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      
      <Route path="/unauthorized" element={<div>Unauthorized Access</div>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
