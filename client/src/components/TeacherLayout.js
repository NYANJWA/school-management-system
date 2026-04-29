import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './EnhancedStudentPortal.css';

function TeacherLayout({ user, children, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchTeacherInfo();
    
    // Listen for profile updates
    const handleProfileUpdate = () => {
      fetchTeacherInfo();
    };
    
    window.addEventListener('teacherProfileUpdated', handleProfileUpdate);
    
    return () => {
      window.removeEventListener('teacherProfileUpdated', handleProfileUpdate);
    };
  }, []);

  const fetchTeacherInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/teacher-settings/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeacherInfo(response.data);
    } catch (error) {
      console.error('Error fetching teacher info:', error);
    }
  };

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
      {/* Dark overlay for mobile when sidebar is open */}
      {sidebarOpen && window.innerWidth <= 768 && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999
          }}
        />
      )}
      
      {/* Sidebar */}
      <div className={`portal-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="student-avatar" style={{ backgroundColor: '#764ba2' }}>
            {teacherInfo?.photo_url ? (
              <img 
                src={teacherInfo.photo_url} 
                alt="Teacher" 
                className="avatar-image"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '32px' }}>👨‍🏫</span>
            )}
          </div>
          <div className="student-info">
            <h3>{user.username}</h3>
            <p className="student-id">
              {teacherInfo ? `${teacherInfo.first_name} ${teacherInfo.last_name}` : 'Teacher'}
            </p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
            onClick={() => handleNavigation('/')}
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Dashboard</span>
          </button>

          <button
            className={`nav-item ${isActive('/teacher-subjects') ? 'active' : ''}`}
            onClick={() => handleNavigation('/teacher-subjects')}
          >
            <span className="nav-icon">📚</span>
            <span className="nav-text">My Subjects</span>
          </button>

          <button
            className={`nav-item ${isActive('/teacher-elearning') ? 'active' : ''}`}
            onClick={() => handleNavigation('/teacher-elearning')}
          >
            <span className="nav-icon">💻</span>
            <span className="nav-text">E-Learning</span>
          </button>

          <button
            className={`nav-item ${isActive('/students') ? 'active' : ''}`}
            onClick={() => handleNavigation('/students')}
          >
            <span className="nav-icon">👨‍🎓</span>
            <span className="nav-text">Students</span>
          </button>

          <button
            className={`nav-item ${isActive('/classes') ? 'active' : ''}`}
            onClick={() => handleNavigation('/classes')}
          >
            <span className="nav-icon">📖</span>
            <span className="nav-text">Classes</span>
          </button>

          <button
            className={`nav-item ${isActive('/attendance') ? 'active' : ''}`}
            onClick={() => handleNavigation('/attendance')}
          >
            <span className="nav-icon">✓</span>
            <span className="nav-text">Attendance</span>
          </button>

          <button
            className={`nav-item ${isActive('/grades') ? 'active' : ''}`}
            onClick={() => handleNavigation('/grades')}
          >
            <span className="nav-icon">📝</span>
            <span className="nav-text">Grades</span>
          </button>

          <button
            className={`nav-item ${isActive('/timetable') ? 'active' : ''}`}
            onClick={() => handleNavigation('/timetable')}
          >
            <span className="nav-icon">📅</span>
            <span className="nav-text">Timetable</span>
          </button>

          <button
            className={`nav-item ${isActive('/teacher-settings') ? 'active' : ''}`}
            onClick={() => handleNavigation('/teacher-settings')}
          >
            <span className="nav-icon">⚙️</span>
            <span className="nav-text">Settings</span>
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
          <h2>Teacher Portal</h2>
        </div>
        <div className="content-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default TeacherLayout;
