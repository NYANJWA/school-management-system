import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './EnhancedStudentPortal.css';

function AdminLayout({ user, children, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleNavigation = (path) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="enhanced-student-portal">
      {/* Sidebar */}
      <div className={`portal-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="student-avatar" style={{ backgroundColor: '#667eea' }}>
            <span style={{ fontSize: '32px' }}>👨‍💼</span>
          </div>
          <div className="student-info">
            <h3>{user.username}</h3>
            <p className="student-id">Administrator</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
            onClick={() => handleNavigation('/')}
            style={{ '--hover-color': 'rgba(59, 130, 246, 0.2)' }}
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Dashboard</span>
          </button>

          <button
            className={`nav-item ${isActive('/teachers') ? 'active' : ''}`}
            onClick={() => handleNavigation('/teachers')}
            style={{ '--hover-color': 'rgba(16, 185, 129, 0.2)' }}
          >
            <span className="nav-icon">👨‍🏫</span>
            <span className="nav-text">Teachers</span>
          </button>

          <button
            className={`nav-item ${isActive('/admin/teacher-assignment') ? 'active' : ''}`}
            onClick={() => handleNavigation('/admin/teacher-assignment')}
            style={{ '--hover-color': 'rgba(139, 92, 246, 0.2)' }}
          >
            <span className="nav-icon">👥</span>
            <span className="nav-text">Teacher Assignment</span>
          </button>

          <button
            className={`nav-item ${isActive('/grades') ? 'active' : ''}`}
            onClick={() => handleNavigation('/grades')}
            style={{ '--hover-color': 'rgba(245, 158, 11, 0.2)' }}
          >
            <span className="nav-icon">📝</span>
            <span className="nav-text">Grades</span>
          </button>

          <button
            className={`nav-item ${isActive('/timetable') ? 'active' : ''}`}
            onClick={() => handleNavigation('/timetable')}
            style={{ '--hover-color': 'rgba(236, 72, 153, 0.2)' }}
          >
            <span className="nav-icon">📅</span>
            <span className="nav-text">Timetable</span>
          </button>

          <button
            className={`nav-item ${isActive('/students') ? 'active' : ''}`}
            onClick={() => handleNavigation('/students')}
            style={{ '--hover-color': 'rgba(14, 165, 233, 0.2)' }}
          >
            <span className="nav-icon">👨‍🎓</span>
            <span className="nav-text">Students</span>
          </button>

          <button
            className={`nav-item ${isActive('/classes') ? 'active' : ''}`}
            onClick={() => handleNavigation('/classes')}
            style={{ '--hover-color': 'rgba(34, 197, 94, 0.2)' }}
          >
            <span className="nav-icon">📚</span>
            <span className="nav-text">Classes</span>
          </button>

          <button
            className={`nav-item ${isActive('/attendance') ? 'active' : ''}`}
            onClick={() => handleNavigation('/attendance')}
            style={{ '--hover-color': 'rgba(168, 85, 247, 0.2)' }}
          >
            <span className="nav-icon">✓</span>
            <span className="nav-text">Attendance</span>
          </button>

          <button
            className={`nav-item ${isActive('/admin/subject-report') ? 'active' : ''}`}
            onClick={() => handleNavigation('/admin/subject-report')}
            style={{ '--hover-color': 'rgba(99, 102, 241, 0.2)' }}
          >
            <span className="nav-icon">📚</span>
            <span className="nav-text">Subject Report</span>
          </button>

          <button
            className={`nav-item ${isActive('/fees') ? 'active' : ''}`}
            onClick={() => handleNavigation('/fees')}
            style={{ '--hover-color': 'rgba(234, 179, 8, 0.2)' }}
          >
            <span className="nav-icon">💰</span>
            <span className="nav-text">Fees</span>
          </button>

          <button
            className={`nav-item ${isActive('/fee-structure') ? 'active' : ''}`}
            onClick={() => handleNavigation('/fee-structure')}
            style={{ '--hover-color': 'rgba(249, 115, 22, 0.2)' }}
          >
            <span className="nav-icon">📄</span>
            <span className="nav-text">Fee Structure</span>
          </button>

          <button
            className={`nav-item ${isActive('/discipline') ? 'active' : ''}`}
            onClick={() => handleNavigation('/discipline')}
            style={{ '--hover-color': 'rgba(239, 68, 68, 0.2)' }}
          >
            <span className="nav-icon">📋</span>
            <span className="nav-text">Discipline Management</span>
          </button>

          <button
            className={`nav-item ${isActive('/supporting-staff') ? 'active' : ''}`}
            onClick={() => handleNavigation('/supporting-staff')}
            style={{ '--hover-color': 'rgba(20, 184, 166, 0.2)' }}
          >
            <span className="nav-icon">👥</span>
            <span className="nav-text">Supporting Staff</span>
          </button>

          <button
            className={`nav-item ${isActive('/student-requests') ? 'active' : ''}`}
            onClick={() => handleNavigation('/student-requests')}
            style={{ '--hover-color': 'rgba(139, 92, 246, 0.2)' }}
          >
            <span className="nav-icon">📝</span>
            <span className="nav-text">Student Requests</span>
          </button>

          <button
            className="nav-item logout"
            onClick={onLogout}
          >
            <span className="nav-icon">🚪</span>
            <span className="nav-text">Logout</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="portal-content">
        <div className="content-header">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h2>School Management System</h2>
        </div>
        <div className="content-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
