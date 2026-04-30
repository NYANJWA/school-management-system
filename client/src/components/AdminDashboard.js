import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import './Dashboard.css';

function AdminDashboard({ user }) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSupportStaff: 0,
    totalClasses: 0,
    todayAttendance: { present: 0, total: 0 }
  });
  const [classDistribution, setClassDistribution] = useState([]);
  const [attendanceTrends, setAttendanceTrends] = useState([]);
  const [feeSummary, setFeeSummary] = useState({
    total_fees: 0,
    collected: 0,
    pending: 0
  });
  const [loading, setLoading] = useState(false); // Start with false for immediate display

  useEffect(() => {
    // Load data in background without blocking UI
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching dashboard data with token:', token ? 'Token exists' : 'No token');

      // Single API call to get all dashboard data
      const response = await axios.get('/api/dashboard/all-data');
      
      console.log('Full response:', response);
      console.log('Response data:', response.data);
      console.log('Stats from response:', response.data.stats);

      // The response.data already contains the unwrapped data
      const data = response.data;

      // Update stats with the data from backend
      if (data.stats) {
        console.log('Setting stats to:', data.stats);
        setStats({
          totalStudents: data.stats.totalStudents || 0,
          totalTeachers: data.stats.totalTeachers || 0,
          totalSupportStaff: data.stats.totalSupportStaff || 0,
          totalClasses: data.stats.totalClasses || 0,
          todayAttendance: data.stats.todayAttendance || { present: 0, total: 0 }
        });
      }
      
      setClassDistribution(data.classDistribution || []);
      setAttendanceTrends(data.attendanceTrends || []);
      setFeeSummary(data.feeSummary || {
        total_fees: 0,
        collected: 0,
        pending: 0
      });

      console.log('Stats state updated successfully');
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      console.error('Error details:', error.response?.data);
      console.error('Make sure the backend server is running on port 5000');
    }
  };

  if (loading) {
    return <div className="loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="welcome-text">Welcome back, {user.username}! Here's your school overview.</p>
          </div>
          <div className="dashboard-date">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>

        {/* Main Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-card-primary">
            <div className="stat-icon students">👨‍🎓</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Total Students</p>
              <span className="stat-trend">Active enrollment</span>
            </div>
          </div>

          <div className="stat-card stat-card-success">
            <div className="stat-icon teachers">👨‍🏫</div>
            <div className="stat-info">
              <h3>{stats.totalTeachers}</h3>
              <p>Total Teachers</p>
              <span className="stat-trend">Teaching staff</span>
            </div>
          </div>

          <div className="stat-card stat-card-info">
            <div className="stat-icon support">👥</div>
            <div className="stat-info">
              <h3>{stats.totalSupportStaff}</h3>
              <p>Total Support Staff</p>
              <span className="stat-trend">Supporting team</span>
            </div>
          </div>
        </div>

        {/* Fee Summary */}
        {feeSummary && (
          <div className="card">
            <h2>💰 Fee Collection Summary</h2>
            {feeSummary.current_term && (
              <p style={{ fontSize: '0.9em', color: '#666', marginBottom: '10px' }}>
                Current Term: <strong>{feeSummary.current_term} {feeSummary.academic_year}</strong>
              </p>
            )}
            <div className="fee-summary-grid">
              <div className="fee-summary-item">
                <span className="fee-label">Total Fees</span>
                <span className="fee-amount fee-total">KSh {(feeSummary.total_fees || 0).toLocaleString()}</span>
              </div>
              <div className="fee-summary-item">
                <span className="fee-label">Collected</span>
                <span className="fee-amount fee-collected">KSh {(feeSummary.collected || 0).toLocaleString()}</span>
              </div>
              <div className="fee-summary-item">
                <span className="fee-label">Pending</span>
                <span className="fee-amount fee-pending">KSh {(feeSummary.pending || 0).toLocaleString()}</span>
              </div>
              <div className="fee-summary-item">
                <span className="fee-label">Collection Rate</span>
                <span className="fee-amount fee-rate">
                  {feeSummary.total_fees > 0 
                    ? `${((feeSummary.collected / feeSummary.total_fees) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="dashboard-grid">
          {/* Class Distribution */}
          <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>📊 Class Distribution</h2>
            <div className="class-distribution" style={{ gap: '6px' }}>
              {classDistribution.filter(cls => cls.student_count > 0).length > 0 ? (
                classDistribution.filter(cls => cls.student_count > 0).map((cls, index) => (
                  <div key={index} className="class-item" style={{ 
                    padding: '6px 8px', 
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px',
                    marginBottom: '4px'
                  }}>
                    <div className="class-name" style={{ 
                      fontSize: '12px', 
                      fontWeight: 'bold',
                      marginBottom: '3px'
                    }}>
                      {cls.class_name}
                    </div>
                    <div className="class-bar-container" style={{ 
                      height: '6px',
                      backgroundColor: '#e0e0e0',
                      borderRadius: '3px',
                      marginBottom: '3px'
                    }}>
                      <div 
                        className="class-bar" 
                        style={{ 
                          width: `${(cls.student_count / Math.max(...classDistribution.filter(c => c.student_count > 0).map(c => c.student_count), 1)) * 100}%`,
                          height: '100%',
                          backgroundColor: '#667eea',
                          borderRadius: '3px'
                        }}
                      ></div>
                    </div>
                    <div className="class-count" style={{ 
                      fontSize: '10px', 
                      color: '#666' 
                    }}>
                      {cls.student_count} {cls.student_count === 1 ? 'student' : 'students'}
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ textAlign: 'center', color: '#666', padding: '15px', fontSize: '12px' }}>
                  No students enrolled yet. Add students to see class distribution.
                </p>
              )}
            </div>
          </div>

          {/* Attendance Trends */}
          <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>📈 Attendance Trends (Last 7 Days)</h2>
            <div className="attendance-trends" style={{ gap: '6px' }}>
              {attendanceTrends.length > 0 ? (
                attendanceTrends.map((trend, index) => (
                  <div key={index} className="trend-item" style={{ 
                    padding: '6px 8px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px',
                    marginBottom: '4px'
                  }}>
                    <div className="trend-date" style={{ 
                      fontSize: '11px', 
                      fontWeight: 'bold',
                      marginBottom: '3px'
                    }}>
                      {new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="trend-bar-container" style={{ 
                      height: '6px',
                      backgroundColor: '#e0e0e0',
                      borderRadius: '3px',
                      marginBottom: '3px'
                    }}>
                      <div 
                        className="trend-bar trend-bar-present" 
                        style={{ 
                          width: `${trend.percentage}%`,
                          height: '100%',
                          backgroundColor: '#28a745',
                          borderRadius: '3px'
                        }}
                        title={`${trend.percentage}% present`}
                      ></div>
                    </div>
                    <div className="trend-stats" style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      fontSize: '9px'
                    }}>
                      <span className="trend-present" style={{ color: '#28a745' }}>{trend.present} present</span>
                      <span className="trend-absent" style={{ color: '#dc3545' }}>{trend.absent} absent</span>
                      <span className="trend-percentage" style={{ fontWeight: 'bold' }}>{trend.percentage}%</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-data" style={{ textAlign: 'center', color: '#666', padding: '15px', fontSize: '12px' }}>
                  No attendance data available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
          <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>⚡ Quick Actions</h2>
          <div className="quick-actions" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
            gap: '8px' 
          }}>
            <a href="/students" className="action-btn action-btn-primary" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #667eea',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#667eea',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>👨‍🎓</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Manage Students</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Add, edit, or view students</small>
              </span>
            </a>
            <a href="/teachers" className="action-btn action-btn-success" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #28a745',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#28a745',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>👨‍🏫</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Manage Teachers</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Add or edit teaching staff</small>
              </span>
            </a>
            <a href="/classes" className="action-btn action-btn-info" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #17a2b8',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#17a2b8',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📚</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Manage Classes</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>View and organize classes</small>
              </span>
            </a>
            <a href="/attendance" className="action-btn action-btn-warning" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #ffc107',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#856404',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>✓</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Mark Attendance</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Record daily attendance</small>
              </span>
            </a>
            <a href="/grades" className="action-btn action-btn-purple" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #6f42c1',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#6f42c1',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📝</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Enter Grades</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Record student grades</small>
              </span>
            </a>
            <a href="/fees" className="action-btn action-btn-danger" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #dc3545',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#dc3545',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>💰</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Manage Fees</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Track fee payments</small>
              </span>
            </a>
            <a href="/fee-structure" className="action-btn action-btn-info" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #17a2b8',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#17a2b8',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📄</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Fee Structure</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Download fee PDFs for parents</small>
              </span>
            </a>
            <a href="/timetable" className="action-btn action-btn-secondary" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #6c757d',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#6c757d',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📅</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Timetable</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Create class schedules</small>
              </span>
            </a>
            <a href="/admin/teacher-assignment" className="action-btn action-btn-success" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #28a745',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#28a745',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>👨‍🏫</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Assign Teachers</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Manage teacher-subject assignments</small>
              </span>
            </a>
            <a href="/admin/subject-report" className="action-btn action-btn-info" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #17a2b8',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#17a2b8',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📚</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Subject Report</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>View all subjects and assignments</small>
              </span>
            </a>
            <a href="/admin/sms" className="action-btn action-btn-primary" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '8px',
              textDecoration: 'none',
              border: '1px solid #667eea',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
              color: '#667eea',
              transition: 'all 0.2s'
            }}>
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📱</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>SMS Notifications</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Send SMS to students & parents</small>
              </span>
            </a>
          </div>
        </div>

        {/* System Status */}
        <div className="card">
          <h2>🔧 System Status</h2>
          <div className="system-status">
            <div className="status-item">
              <span className="status-indicator status-active"></span>
              <span>System Online</span>
            </div>
            <div className="status-item">
              <span className="status-indicator status-active"></span>
              <span>Database Connected</span>
            </div>
            <div className="status-item">
              <span className="status-indicator status-active"></span>
              <span>All Services Running</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
