import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function TeacherDashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [myClasses, setMyClasses] = useState([]);
  const [recentGrades, setRecentGrades] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch basic stats
      const statsRes = await axios.get('/api/dashboard/stats', { headers });
      setStats(statsRes.data);

      // Fetch all classes (teacher can see all)
      const classesRes = await axios.get('/api/classes', { headers });
      setMyClasses(classesRes.data.slice(0, 6)); // Show first 6 classes

      // Fetch recent grades
      const gradesRes = await axios.get('/api/grades', { 
        headers,
        params: { limit: 5 }
      });
      setRecentGrades(gradesRes.data.slice(0, 5));

      // Fetch today's timetable
      const today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
      const timetableRes = await axios.get('/api/timetable', { 
        headers,
        params: { day_of_week: today }
      });
      setTodaySchedule(timetableRes.data.slice(0, 5));

    } catch (error) {
      console.error('Error fetching teacher dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading teacher dashboard...</div>;
  }

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Teacher Dashboard</h1>
            <p className="welcome-text">
              Welcome back, {user.username}! 
              <span style={{ marginLeft: '10px', color: '#667eea', fontWeight: 'bold' }}>
                Teaching Number: {user.username}
              </span>
            </p>
            <p className="welcome-text" style={{ fontSize: '14px', marginTop: '5px' }}>
              Ready to inspire young minds today?
            </p>
          </div>
          <div className="dashboard-date">{today}</div>
        </div>

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card stat-card-primary">
            <div className="stat-icon students">👨‍🎓</div>
            <div className="stat-info">
              <h3>{stats?.totalStudents || 0}</h3>
              <p>Total Students</p>
              <span className="stat-trend">In all classes</span>
            </div>
          </div>

          <div className="stat-card stat-card-info">
            <div className="stat-icon classes">📚</div>
            <div className="stat-info">
              <h3>{stats?.totalClasses || 0}</h3>
              <p>Active Classes</p>
              <span className="stat-trend">This academic year</span>
            </div>
          </div>

          <div className="stat-card stat-card-warning">
            <div className="stat-icon attendance">✓</div>
            <div className="stat-info">
              <h3>{stats?.todayAttendance?.present || 0}/{stats?.todayAttendance?.total || 0}</h3>
              <p>Today's Attendance</p>
              <span className="stat-trend">
                {stats?.todayAttendance?.total > 0 
                  ? `${((stats.todayAttendance.present / stats.todayAttendance.total) * 100).toFixed(1)}%`
                  : 'Not marked yet'
                }
              </span>
            </div>
          </div>

          <div className="stat-card stat-card-success">
            <div className="stat-icon">📝</div>
            <div className="stat-info">
              <h3>{recentGrades.length}</h3>
              <p>Recent Grades</p>
              <span className="stat-trend">Last entries</span>
            </div>
          </div>
        </div>

        {/* My Subjects - Prominent Card */}
        <div className="card" style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          marginBottom: '30px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ color: 'white', marginBottom: '10px' }}>📚 My Teaching Subjects</h2>
              <p style={{ fontSize: '16px', opacity: 0.9, marginBottom: '0' }}>
                View and manage the subjects you teach. Assign yourself to available subjects.
              </p>
            </div>
            <a 
              href="/teacher-subjects" 
              style={{
                backgroundColor: 'white',
                color: '#667eea',
                padding: '15px 30px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '16px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s'
              }}
              onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            >
              Manage My Subjects →
            </a>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Today's Schedule */}
          <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>📅 Today's Schedule</h2>
            {todaySchedule.length > 0 ? (
              <div className="schedule-list" style={{ gap: '8px' }}>
                {todaySchedule.map((item, index) => (
                  <div key={index} className="schedule-item" style={{ 
                    padding: '8px', 
                    fontSize: '12px',
                    borderRadius: '4px',
                    backgroundColor: '#f8f9fa'
                  }}>
                    <div className="schedule-time" style={{ fontSize: '11px', marginBottom: '4px' }}>
                      <strong>{item.start_time}</strong>
                      <span style={{ margin: '0 4px' }}>to</span>
                      <strong>{item.end_time}</strong>
                    </div>
                    <div className="schedule-details">
                      <div className="schedule-subject" style={{ fontSize: '12px', fontWeight: 'bold' }}>
                        {item.subject_name}
                      </div>
                      <div className="schedule-class" style={{ fontSize: '11px', color: '#666' }}>
                        {item.class_name}
                      </div>
                      <div className="schedule-room" style={{ fontSize: '10px', color: '#888' }}>
                        Room: {item.room_number || 'TBA'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data" style={{ padding: '15px 0', textAlign: 'center' }}>
                <p style={{ fontSize: '13px', margin: '0 0 5px 0' }}>No classes scheduled for today</p>
                <small style={{ fontSize: '11px' }}>Enjoy your day off! 😊</small>
              </div>
            )}
          </div>

          {/* My Classes */}
          <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
            <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>📚 Classes Overview</h2>
            <div className="classes-grid" style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
              gap: '8px' 
            }}>
              {myClasses.map((cls, index) => (
                <div key={index} className="class-card" style={{ 
                  padding: '8px', 
                  border: '1px solid #e0e0e0', 
                  borderRadius: '6px',
                  backgroundColor: '#f8f9fa'
                }}>
                  <div className="class-card-header" style={{ marginBottom: '6px' }}>
                    <h3 style={{ 
                      fontSize: '13px', 
                      margin: '0 0 3px 0', 
                      fontWeight: 'bold',
                      color: '#333'
                    }}>
                      {cls.name} {cls.section}
                    </h3>
                    <span className="class-badge" style={{ 
                      fontSize: '10px', 
                      padding: '2px 6px',
                      backgroundColor: '#667eea',
                      color: 'white',
                      borderRadius: '10px'
                    }}>
                      Grade {cls.grade_level}
                    </span>
                  </div>
                  <div className="class-card-body">
                    <div className="class-stat" style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      fontSize: '11px',
                      marginBottom: '3px'
                    }}>
                      <span className="class-stat-icon" style={{ marginRight: '4px' }}>👨‍🎓</span>
                      <span>{cls.student_count} students</span>
                    </div>
                    {cls.teacher_name && (
                      <div className="class-stat" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        fontSize: '10px',
                        color: '#666',
                        marginBottom: '2px'
                      }}>
                        <span className="class-stat-icon" style={{ marginRight: '4px' }}>👨‍🏫</span>
                        <span>{cls.teacher_name}</span>
                      </div>
                    )}
                    {cls.room_number && (
                      <div className="class-stat" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        fontSize: '10px',
                        color: '#666'
                      }}>
                        <span className="class-stat-icon" style={{ marginRight: '4px' }}>🏫</span>
                        <span>Room {cls.room_number}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Grades */}
        {recentGrades.length > 0 && (
          <div className="card">
            <h2>📝 Recently Entered Grades</h2>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentGrades.map((grade, index) => (
                    <tr key={index}>
                      <td>{grade.student_name}</td>
                      <td>{grade.subject_name}</td>
                      <td>{grade.marks_obtained}/{grade.total_marks}</td>
                      <td>{((grade.marks_obtained / grade.total_marks) * 100).toFixed(1)}%</td>
                      <td><span className="grade-badge">{grade.grade || 'N/A'}</span></td>
                      <td>{grade.exam_date || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="card" style={{ padding: '12px', minHeight: 'auto' }}>
          <h2 style={{ fontSize: '16px', marginBottom: '10px' }}>⚡ Quick Actions</h2>
          <div className="quick-actions" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
            gap: '8px' 
          }}>
            <a href="/teacher-subjects" className="action-btn action-btn-primary" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📚</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>My Subjects</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Manage teaching subjects</small>
              </span>
            </a>
            <a href="/teacher-elearning" className="action-btn action-btn-primary" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>💻</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>E-Learning</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Upload assignments & notes</small>
              </span>
            </a>
            <a href="/attendance" className="action-btn action-btn-primary" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>✓</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Mark Attendance</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Record today's attendance</small>
              </span>
            </a>
            <a href="/grades" className="action-btn action-btn-success" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📝</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>Enter Grades</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Add student grades</small>
              </span>
            </a>
            <a href="/students" className="action-btn action-btn-info" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>👨‍🎓</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>View Students</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Student information</small>
              </span>
            </a>
            <a href="/timetable" className="action-btn action-btn-warning" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📅</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>View Timetable</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>Check class schedule</small>
              </span>
            </a>
            <a href="/classes" className="action-btn action-btn-secondary" style={{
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
              <span className="action-icon" style={{ fontSize: '16px', marginBottom: '4px' }}>📚</span>
              <span className="action-text" style={{ textAlign: 'center' }}>
                <strong style={{ fontSize: '11px', display: 'block', marginBottom: '2px' }}>My Classes</strong>
                <small style={{ fontSize: '9px', color: '#666' }}>View class details</small>
              </span>
            </a>
          </div>
        </div>

        {/* Tips for Teachers */}
        <div className="card tips-card">
          <h2>💡 Teacher Tips</h2>
          <div className="tips-list">
            <div className="tip-item">
              <span className="tip-icon">✓</span>
              <span>Mark attendance early in the day for accurate records</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">📝</span>
              <span>Enter grades promptly after assessments</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">📊</span>
              <span>Review student performance regularly</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">💬</span>
              <span>Keep parent contact information updated</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeacherDashboard;
