import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import AdminTeacherAssignment from './components/AdminTeacherAssignment';
import SubjectTeacherReport from './components/SubjectTeacherReport';
import TeacherDashboard from './components/TeacherDashboard';
import TeacherElearning from './components/TeacherElearning';
import TeacherSubjects from './components/TeacherSubjects';
import TeacherSettings from './components/TeacherSettings';
import StudentDashboard from './components/StudentDashboard';
import EnhancedStudentPortal from './components/EnhancedStudentPortal';
import Students from './components/Students';
import Teachers from './components/Teachers';
import Classes from './components/Classes';
import Attendance from './components/Attendance';
import Grades from './components/Grades';
import Timetable from './components/Timetable';
import Fees from './components/Fees';
import AdminFeeStructure from './components/AdminFeeStructure';
import AdminLayout from './components/AdminLayout';
import TeacherLayout from './components/TeacherLayout';
import DisciplineManagement from './components/DisciplineManagement';
import SupportingStaff from './components/SupportingStaff';
import StudentRequestsManagement from './components/StudentRequestsManagement';
import SMSManagement from './components/SMSManagement';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Render appropriate dashboard based on user role
  const renderDashboard = () => {
    if (!user) return <Navigate to="/login" />;
    
    switch (user.role) {
      case 'admin':
        return (
          <AdminLayout user={user} onLogout={handleLogout}>
            <AdminDashboard user={user} />
          </AdminLayout>
        );
      case 'teacher':
        return (
          <TeacherLayout user={user} onLogout={handleLogout}>
            <TeacherDashboard user={user} />
          </TeacherLayout>
        );
      case 'student':
        return <EnhancedStudentPortal user={user} />;
      default:
        return (
          <AdminLayout user={user} onLogout={handleLogout}>
            <AdminDashboard user={user} />
          </AdminLayout>
        );
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // Wrap content with appropriate layout based on user role
  const wrapWithLayout = (content) => {
    if (!user) return content;
    
    switch (user.role) {
      case 'admin':
        return (
          <AdminLayout user={user} onLogout={handleLogout}>
            {content}
          </AdminLayout>
        );
      case 'teacher':
        return (
          <TeacherLayout user={user} onLogout={handleLogout}>
            {content}
          </TeacherLayout>
        );
      default:
        return content;
    }
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/" 
            element={renderDashboard()} 
          />
          <Route 
            path="/students" 
            element={user ? wrapWithLayout(<Students user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/teachers" 
            element={user ? wrapWithLayout(<Teachers user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/classes" 
            element={user ? wrapWithLayout(<Classes user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/attendance" 
            element={user ? wrapWithLayout(<Attendance user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/grades" 
            element={user ? wrapWithLayout(<Grades user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/timetable" 
            element={user ? wrapWithLayout(<Timetable user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/fees" 
            element={user && user.role === 'admin' ? wrapWithLayout(<Fees user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/fee-structure" 
            element={user && user.role === 'admin' ? wrapWithLayout(<AdminFeeStructure user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher-elearning" 
            element={user && user.role === 'teacher' ? wrapWithLayout(<TeacherElearning user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher-subjects" 
            element={user && user.role === 'teacher' ? wrapWithLayout(<TeacherSubjects user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher-settings" 
            element={user && user.role === 'teacher' ? wrapWithLayout(<TeacherSettings user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/teacher-assignment" 
            element={user && user.role === 'admin' ? wrapWithLayout(<AdminTeacherAssignment user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/subject-report" 
            element={user && user.role === 'admin' ? wrapWithLayout(<SubjectTeacherReport user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/discipline" 
            element={user && user.role === 'admin' ? wrapWithLayout(<DisciplineManagement user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/supporting-staff" 
            element={user && user.role === 'admin' ? wrapWithLayout(<SupportingStaff user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/student-requests" 
            element={user && user.role === 'admin' ? wrapWithLayout(<StudentRequestsManagement user={user} />) : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/sms" 
            element={user && user.role === 'admin' ? wrapWithLayout(<SMSManagement user={user} />) : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
