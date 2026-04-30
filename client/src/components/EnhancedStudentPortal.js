import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EnhancedStudentPortal.css';

// Import sub-components
import StudentFinancials from './StudentPortal/Financials';
import StudentAcademics from './StudentPortal/Academics';
import StudentRequests from './StudentPortal/Requests';
import StudentSettings from './StudentPortal/Settings';
import StudentEvaluation from './StudentPortal/Evaluation';
import StudentProfile from './StudentPortal/Profile';
import SubjectRegistration from './StudentPortal/SubjectRegistration';
import StudentElearning from './StudentPortal/Elearning';
import FeeStructure from './StudentPortal/FeeStructure';
import DisciplineStatus from './StudentPortal/DisciplineStatus';

function EnhancedStudentPortal({ user }) {
  // Initialize activeSection from URL hash or localStorage, fallback to 'dashboard'
  const getInitialSection = () => {
    // Check URL hash first (e.g., #academics or #academics/grades)
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const [section, tab] = hash.split('/');
      if (tab) {
        setActiveTab(tab);
      }
      return section;
    }
    
    // Check localStorage for last visited section
    const savedSection = localStorage.getItem('studentPortalSection');
    const savedTab = localStorage.getItem('studentPortalTab');
    if (savedSection) {
      if (savedTab) {
        setActiveTab(savedTab);
      }
      return savedSection;
    }
    
    // Default to dashboard
    return 'dashboard';
  };

  const [activeSection, setActiveSection] = useState(getInitialSection());
  const [activeTab, setActiveTab] = useState(null);
  const [studentInfo, setStudentInfo] = useState(null);
  const [financialSummary, setFinancialSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768); // Start closed on mobile
  const [profileImage, setProfileImage] = useState(null);
  const [disciplineStatus, setDisciplineStatus] = useState(null);
  const [isRestricted, setIsRestricted] = useState(false);
  
  // State for collapsible menu sections
  const [expandedSections, setExpandedSections] = useState({
    financials: false,
    academics: false,
    requests: false,
    evaluation: false,
    discipline: false,
    settings: false,
    account: false
  });

  // Update URL and localStorage when section or tab changes
  useEffect(() => {
    // Update URL hash
    const hashValue = activeTab ? `${activeSection}/${activeTab}` : activeSection;
    window.location.hash = hashValue;
    
    // Save to localStorage
    localStorage.setItem('studentPortalSection', activeSection);
    if (activeTab) {
      localStorage.setItem('studentPortalTab', activeTab);
    } else {
      localStorage.removeItem('studentPortalTab');
    }
  }, [activeSection, activeTab]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        const [section, tab] = hash.split('/');
        if (section !== activeSection) {
          setActiveSection(section);
        }
        if (tab !== activeTab) {
          setActiveTab(tab || null);
        }
      } else if (activeSection !== 'dashboard') {
        setActiveSection('dashboard');
        setActiveTab(null);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [activeSection, activeTab]);

  // Update expanded sections when activeSection changes
  useEffect(() => {
    // Auto-expand section when navigating to one of its items
    const sectionMappings = {
      'financials': 'financials',
      'fee-structure': 'financials',
      'academics': 'academics', 
      'registration': 'academics',
      'elearning': 'academics',
      'requests': 'requests',
      'evaluation': 'evaluation',
      'discipline': 'discipline',
      'settings': 'settings'
    };
    
    const targetSection = sectionMappings[activeSection];
    if (targetSection) {
      setExpandedSections(prev => ({
        ...prev,
        [targetSection]: true
      }));
    }
  }, [activeSection]);

  useEffect(() => {
    fetchStudentData();
    
    // Listen for profile image updates
    const handleProfileImageUpdate = (event) => {
      setProfileImage(event.detail.profileImage);
    };
    
    window.addEventListener('profileImageUpdated', handleProfileImageUpdate);
    
    return () => {
      window.removeEventListener('profileImageUpdated', handleProfileImageUpdate);
    };
  }, []);

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch student info
      const studentsRes = await axios.get('/api/students', { headers });
      const student = studentsRes.data.find(s => s.user_id === user.id) || studentsRes.data[0];
      
      // Add admission_number from username
      if (student) {
        student.admission_number = user.username;
      }
      
      setStudentInfo(student);
      
      // Set initial profile image
      if (student && student.photo_url) {
        setProfileImage(student.photo_url);
      }

      // Fetch discipline status
      if (student) {
        try {
          const disciplineRes = await axios.get(`/api/discipline/student/${student.id}/status`, { headers });
          setDisciplineStatus(disciplineRes.data);
          
          // Check if student is restricted (suspended or expelled with ACTIVE status)
          // Only active actions should restrict access - revoked actions are deleted from DB
          const hasActiveAction = disciplineRes.data.actions && 
                                   disciplineRes.data.actions.some(action => action.status === 'active');
          setIsRestricted(hasActiveAction);
          
          // If restricted, force navigate to discipline section
          if (hasActiveAction) {
            setActiveSection('discipline');
          }
        } catch (error) {
          console.error('Error fetching discipline status:', error);
        }
      }

      // Fetch financial summary
      const financialRes = await axios.get('/api/student-portal/financials/summary', { headers });
      setFinancialSummary(financialRes.data);

    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // Show confirmation dialog
    const confirmLogout = window.confirm(
      'Are you sure you want to logout from the student portal?'
    );
    
    if (confirmLogout) {
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect to login page
      window.location.href = '/login';
    }
  };

  const handleNavigation = (section, tab = null) => {
    // If student is restricted (suspended/expelled), only allow discipline section
    if (isRestricted && section !== 'discipline') {
      alert('Access Restricted: Your account has been suspended or expelled. Please check the Discipline Status section for details and to submit an appeal.');
      setActiveSection('discipline');
      return;
    }
    
    setActiveSection(section);
    setActiveTab(tab);
    
    // Auto-close sidebar on mobile after navigation
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
    
    // Trigger tab change in the target component
    if (tab) {
      // Use a small delay to ensure the component is rendered first
      setTimeout(() => {
        const event = new CustomEvent('changeTab', { detail: { tab } });
        window.dispatchEvent(event);
      }, 100);
    }
  };

  // Toggle section expansion
  const toggleSection = (sectionName) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionName]: !prev[sectionName]
    }));
  };

  if (loading) {
    return <div className="loading">Loading student portal...</div>;
  }

  if (!studentInfo) {
    return (
      <div className="main-content">
        <div className="container">
          <div className="card">
            <h2>Welcome, {user.username}!</h2>
            <p>No student profile found. Please contact your administrator.</p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <StudentDashboard 
          studentInfo={studentInfo} 
          financialSummary={financialSummary} 
          onNavigate={handleNavigation}
        />;
      case 'profile':
        return <StudentProfile studentInfo={studentInfo} />;
      case 'financials':
        return <StudentFinancials studentInfo={studentInfo} initialTab={activeTab} />;
      case 'fee-structure':
        return <FeeStructure />;
      case 'academics':
        return <StudentAcademics studentInfo={studentInfo} initialTab={activeTab} />;
      case 'registration':
        return <SubjectRegistration studentInfo={studentInfo} />;
      case 'elearning':
        return <StudentElearning studentInfo={studentInfo} />;
      case 'requests':
        return <StudentRequests studentInfo={studentInfo} />;
      case 'settings':
        return <StudentSettings />;
      case 'evaluation':
        return <StudentEvaluation studentInfo={studentInfo} />;
      case 'discipline':
        return <DisciplineStatus studentInfo={studentInfo} onStatusChange={fetchStudentData} />;
      default:
        return <StudentDashboard 
          studentInfo={studentInfo} 
          financialSummary={financialSummary} 
          onNavigate={handleNavigation}
        />;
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
          <div className="student-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="avatar-image" />
            ) : (
              <span className="avatar-initials">
                {studentInfo.first_name.charAt(0)}{studentInfo.last_name.charAt(0)}
              </span>
            )}
          </div>
          <div className="student-info">
            <h3>{studentInfo.first_name} {studentInfo.last_name}</h3>
            <p>{studentInfo.admission_number || user.username}</p>
            <div className="user-status">
              <span className="status-indicator">🟢</span>
              <span className="status-text">Online</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {isRestricted && (
            <div style={{ 
              padding: '10px', 
              margin: '10px', 
              background: '#fff3cd', 
              border: '1px solid #ffc107', 
              borderRadius: '4px',
              fontSize: '12px',
              color: '#856404'
            }}>
              <strong>⚠️ Access Restricted</strong>
              <p style={{ margin: '5px 0 0 0' }}>Your account is suspended/expelled. Only Discipline section is accessible.</p>
            </div>
          )}
          
          <button
            className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''} ${isRestricted ? 'disabled' : ''}`}
            onClick={() => handleNavigation('dashboard')}
            disabled={isRestricted}
            style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-text">Dashboard</span>
          </button>

          <button
            className={`nav-item ${activeSection === 'profile' ? 'active' : ''} ${isRestricted ? 'disabled' : ''}`}
            onClick={() => handleNavigation('profile')}
            disabled={isRestricted}
            style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
          >
            <span className="nav-icon">👤</span>
            <span className="nav-text">My Profile</span>
          </button>

          {/* Financials Section */}
          <div className="nav-section">
            <button 
              className={`nav-section-header ${isRestricted ? 'disabled' : ''}`}
              onClick={() => !isRestricted && toggleSection('financials')}
              disabled={isRestricted}
              style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
            >
              <span className="nav-icon">💰</span>
              <span className="nav-text">Financials</span>
              <span className={`expand-icon ${expandedSections.financials ? 'expanded' : ''}`}>
                {expandedSections.financials ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.financials && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'financials' ? 'active' : ''}`}
                  onClick={() => handleNavigation('financials')}
                >
                  <span className="nav-icon">💳</span>
                  <span className="nav-text">Fee Management</span>
                </button>
                <button
                  className={`nav-item sub-item ${activeSection === 'fee-structure' ? 'active' : ''}`}
                  onClick={() => handleNavigation('fee-structure')}
                >
                  <span className="nav-icon">📄</span>
                  <span className="nav-text">Fee Structure</span>
                </button>
              </div>
            )}
          </div>

          {/* Academics Section */}
          <div className="nav-section">
            <button 
              className={`nav-section-header ${isRestricted ? 'disabled' : ''}`}
              onClick={() => !isRestricted && toggleSection('academics')}
              disabled={isRestricted}
              style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
            >
              <span className="nav-icon">📚</span>
              <span className="nav-text">Academics</span>
              <span className={`expand-icon ${expandedSections.academics ? 'expanded' : ''}`}>
                {expandedSections.academics ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.academics && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'academics' ? 'active' : ''}`}
                  onClick={() => handleNavigation('academics')}
                >
                  <span className="nav-icon">📊</span>
                  <span className="nav-text">Academic Records</span>
                </button>
                <button
                  className={`nav-item sub-item ${activeSection === 'registration' ? 'active' : ''}`}
                  onClick={() => handleNavigation('registration')}
                >
                  <span className="nav-icon">📝</span>
                  <span className="nav-text">Subject Registration</span>
                </button>
                <button
                  className={`nav-item sub-item ${activeSection === 'elearning' ? 'active' : ''}`}
                  onClick={() => handleNavigation('elearning')}
                >
                  <span className="nav-icon">💻</span>
                  <span className="nav-text">E-Learning</span>
                </button>
              </div>
            )}
          </div>

          {/* Student Requests Section */}
          <div className="nav-section">
            <button 
              className={`nav-section-header ${isRestricted ? 'disabled' : ''}`}
              onClick={() => !isRestricted && toggleSection('requests')}
              disabled={isRestricted}
              style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
            >
              <span className="nav-icon">📝</span>
              <span className="nav-text">Student Requests</span>
              <span className={`expand-icon ${expandedSections.requests ? 'expanded' : ''}`}>
                {expandedSections.requests ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.requests && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'requests' ? 'active' : ''}`}
                  onClick={() => handleNavigation('requests')}
                >
                  <span className="nav-icon">📋</span>
                  <span className="nav-text">My Requests</span>
                </button>
              </div>
            )}
          </div>

          {/* Evaluation Section */}
          <div className="nav-section">
            <button 
              className={`nav-section-header ${isRestricted ? 'disabled' : ''}`}
              onClick={() => !isRestricted && toggleSection('evaluation')}
              disabled={isRestricted}
              style={{ opacity: isRestricted ? 0.5 : 1, cursor: isRestricted ? 'not-allowed' : 'pointer' }}
            >
              <span className="nav-icon">⭐</span>
              <span className="nav-text">Evaluation</span>
              <span className={`expand-icon ${expandedSections.evaluation ? 'expanded' : ''}`}>
                {expandedSections.evaluation ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.evaluation && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'evaluation' ? 'active' : ''}`}
                  onClick={() => handleNavigation('evaluation')}
                >
                  <span className="nav-icon">📊</span>
                  <span className="nav-text">Subject Evaluation</span>
                </button>
              </div>
            )}
          </div>

          {/* Discipline Section */}
          <div className="nav-section">
            <button 
              className="nav-section-header"
              onClick={() => toggleSection('discipline')}
            >
              <span className="nav-icon">⚠️</span>
              <span className="nav-text">Discipline</span>
              <span className={`expand-icon ${expandedSections.discipline ? 'expanded' : ''}`}>
                {expandedSections.discipline ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.discipline && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'discipline' ? 'active' : ''}`}
                  onClick={() => handleNavigation('discipline')}
                >
                  <span className="nav-icon">📋</span>
                  <span className="nav-text">Discipline Status</span>
                </button>
              </div>
            )}
          </div>

          {/* Settings Section */}
          <div className="nav-section">
            <button 
              className="nav-section-header"
              onClick={() => toggleSection('settings')}
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-text">Settings</span>
              <span className={`expand-icon ${expandedSections.settings ? 'expanded' : ''}`}>
                {expandedSections.settings ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.settings && (
              <div className="nav-submenu">
                <button
                  className={`nav-item sub-item ${activeSection === 'settings' ? 'active' : ''}`}
                  onClick={() => handleNavigation('settings')}
                >
                  <span className="nav-icon">🔧</span>
                  <span className="nav-text">Account Settings</span>
                </button>
              </div>
            )}
          </div>

          {/* Account Section */}
          <div className="nav-section">
            <button 
              className="nav-section-header"
              onClick={() => toggleSection('account')}
            >
              <span className="nav-icon">👤</span>
              <span className="nav-text">Account</span>
              <span className={`expand-icon ${expandedSections.account ? 'expanded' : ''}`}>
                {expandedSections.account ? '▼' : '▶'}
              </span>
            </button>
            {expandedSections.account && (
              <div className="nav-submenu">
                <button
                  className="nav-item sub-item logout-button"
                  onClick={handleLogout}
                  title="Logout from student portal"
                >
                  <span className="nav-icon">🚪</span>
                  <span className="nav-text">Logout</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="portal-content">
        <div className="content-header">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h1>{activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}</h1>
          
          <div className="header-actions">
            <div className="user-welcome">
              Welcome, {studentInfo.first_name}
            </div>
            <button className="header-logout-btn" onClick={handleLogout} title="Logout">
              🚪 Logout
            </button>
          </div>
        </div>

        <div className="content-body">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

// Dashboard Component
function StudentDashboard({ studentInfo, financialSummary, onNavigate }) {
  const handleQuickLinkClick = (section, tab = null) => {
    if (onNavigate) {
      onNavigate(section, tab);
    }
  };

  return (
    <div className="dashboard-content">
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="welcome-avatar">
            {studentInfo.photo_url ? (
              <img src={studentInfo.photo_url} alt="Profile" className="welcome-avatar-img" />
            ) : (
              <span className="welcome-avatar-initials">
                {studentInfo.first_name.charAt(0)}{studentInfo.last_name.charAt(0)}
              </span>
            )}
          </div>
          <div className="welcome-text">
            <h2>Welcome back, {studentInfo.first_name}!</h2>
            <p>Here's your academic overview</p>
          </div>
        </div>
      </div>

      <div className="dashboard-cards" style={{ gap: '12px' }}>
        <div className="dash-card financial" style={{ 
          padding: '12px', 
          minHeight: 'auto',
          borderRadius: '6px'
        }}>
          <div className="card-icon" style={{ fontSize: '20px', marginBottom: '6px' }}>💰</div>
          <div className="card-content">
            <h3 style={{ fontSize: '14px', marginBottom: '8px' }}>Financial Summary</h3>
            <div className="financial-details" style={{ gap: '4px' }}>
              <div className="detail-row" style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                fontSize: '11px',
                marginBottom: '3px'
              }}>
                <span>Total Billed:</span>
                <strong>KSh {(financialSummary?.total_billed || 0).toLocaleString()}</strong>
              </div>
              <div className="detail-row" style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                fontSize: '11px',
                marginBottom: '3px'
              }}>
                <span>Total Paid:</span>
                <strong className="text-success">KSh {(financialSummary?.total_paid || 0).toLocaleString()}</strong>
              </div>
              <div className="detail-row" style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                fontSize: '11px'
              }}>
                <span>Balance:</span>
                <strong className="text-danger">KSh {(financialSummary?.balance || 0).toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="dash-card academic" style={{ 
          padding: '12px', 
          minHeight: 'auto',
          borderRadius: '6px'
        }}>
          <div className="card-icon" style={{ fontSize: '20px', marginBottom: '6px' }}>📚</div>
          <div className="card-content">
            <h3 style={{ fontSize: '14px', marginBottom: '8px' }}>Academic Info</h3>
            <div className="academic-details">
              <p style={{ fontSize: '11px', marginBottom: '3px' }}>
                <strong>Class:</strong> {studentInfo.class_name} {studentInfo.section}
              </p>
              <p style={{ fontSize: '11px', marginBottom: '3px' }}>
                <strong>Roll Number:</strong> {studentInfo.roll_number}
              </p>
              <p style={{ fontSize: '11px', marginBottom: '0' }}>
                <strong>Status:</strong> <span className="badge badge-active" style={{ 
                  fontSize: '9px', 
                  padding: '2px 6px' 
                }}>{studentInfo.status}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="quick-links" style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>Quick Links</h3>
        <div className="links-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
          gap: '8px' 
        }}>
          <div 
            className="link-card clickable" 
            onClick={() => handleQuickLinkClick('elearning')}
            title="Go to E-Learning Platform"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span className="link-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>💻</span>
            <span style={{ fontSize: '11px', textAlign: 'center' }}>E-Learning</span>
          </div>
          <div 
            className="link-card clickable" 
            onClick={() => handleQuickLinkClick('financials', 'payment')}
            title="Go to Fee Payment section"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span className="link-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>💳</span>
            <span style={{ fontSize: '11px', textAlign: 'center' }}>Fee Payment</span>
          </div>
          <div 
            className="link-card clickable" 
            onClick={() => handleQuickLinkClick('financials', 'statement')}
            title="Go to Fee Statement section"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span className="link-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📄</span>
            <span style={{ fontSize: '11px', textAlign: 'center' }}>Fee Statement</span>
          </div>
          <div 
            className="link-card clickable" 
            onClick={() => handleQuickLinkClick('academics', 'examcard')}
            title="Go to Exam Card section"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span className="link-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📝</span>
            <span style={{ fontSize: '11px', textAlign: 'center' }}>Exam Card</span>
          </div>
          <div 
            className="link-card clickable" 
            onClick={() => handleQuickLinkClick('academics', 'transcript')}
            title="Go to Transcript section"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <span className="link-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📊</span>
            <span style={{ fontSize: '11px', textAlign: 'center' }}>Transcript</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnhancedStudentPortal;
