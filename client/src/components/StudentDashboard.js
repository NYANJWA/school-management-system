import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function StudentDashboard({ user }) {
  const [studentInfo, setStudentInfo] = useState(null);
  const [myGrades, setMyGrades] = useState([]);
  const [myAttendance, setMyAttendance] = useState(null);
  const [myTimetable, setMyTimetable] = useState([]);
  const [myFees, setMyFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Get current user's student record by user_id
      // First, we need to get all students and find the one matching the current user
      const studentsRes = await axios.get('/api/students', { headers });
      
      // In a real scenario, the backend should have an endpoint like /api/students/me
      // For now, we'll find the student by matching user data
      // You should add user_id to the JWT token payload and use it to fetch the specific student
      const student = studentsRes.data.find(s => s.user_id === user.id) || studentsRes.data[0];

      if (student) {
        // Add admission_number from username
        student.admission_number = user.username;
        setStudentInfo(student);

        // Fetch student grades
        const gradesRes = await axios.get('/api/grades', {
          headers,
          params: { student_id: student.id }
        });
        setMyGrades(gradesRes.data);

        // Fetch student attendance summary
        const attendanceRes = await axios.get(`/api/attendance/student/${student.id}`, { headers });
        setMyAttendance(attendanceRes.data);

        // Fetch student's class timetable
        if (student.class_id) {
          const timetableRes = await axios.get('/api/timetable', {
            headers,
            params: { class_id: student.class_id }
          });
          setMyTimetable(timetableRes.data);
        }

        // Fetch student fees
        const feesRes = await axios.get('/api/fees', {
          headers,
          params: { student_id: student.id }
        });
        setMyFees(feesRes.data);
      }
    } catch (error) {
      console.error('Error fetching student dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading student dashboard...</div>;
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

  const attendancePercentage = myAttendance?.total_days > 0
    ? ((myAttendance.present_days / myAttendance.total_days) * 100).toFixed(1)
    : 0;

  const averageGrade = myGrades.length > 0
    ? (myGrades.reduce((sum, g) => sum + (g.marks_obtained / g.total_marks * 100), 0) / myGrades.length).toFixed(1)
    : 0;

  const totalFees = myFees.reduce((sum, f) => sum + f.amount, 0);
  const paidFees = myFees.reduce((sum, f) => sum + (f.total_paid || 0), 0);
  const pendingFees = totalFees - paidFees;

  const today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
  const todaySchedule = myTimetable.filter(t => t.day_of_week === today);

  return (
    <div className="main-content">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p className="welcome-text">Welcome back, {studentInfo.first_name} {studentInfo.last_name}!</p>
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

        {/* Student Profile Card */}
        <div className="card student-profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {studentInfo.first_name.charAt(0)}{studentInfo.last_name.charAt(0)}
            </div>
            <div className="profile-info">
              <h2>{studentInfo.first_name} {studentInfo.last_name}</h2>
              <div className="profile-details">
                <span className="profile-detail">
                  <strong>Admission No:</strong> {studentInfo.admission_number || user.username}
                </span>
                <span className="profile-detail">
                  <strong>Roll No:</strong> {studentInfo.roll_number}
                </span>
                <span className="profile-detail">
                  <strong>Class:</strong> {studentInfo.class_name} {studentInfo.section}
                </span>
                <span className="profile-detail">
                  <strong>Status:</strong> <span className={`badge badge-${studentInfo.status}`}>{studentInfo.status}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card stat-card-primary">
            <div className="stat-icon">✓</div>
            <div className="stat-info">
              <h3>{attendancePercentage}%</h3>
              <p>Attendance Rate</p>
              <span className="stat-trend">{myAttendance?.present_days || 0} of {myAttendance?.total_days || 0} days</span>
            </div>
          </div>

          <div className="stat-card stat-card-success">
            <div className="stat-icon">📝</div>
            <div className="stat-info">
              <h3>{averageGrade}%</h3>
              <p>Average Grade</p>
              <span className="stat-trend">{myGrades.length} subjects</span>
            </div>
          </div>

          <div className="stat-card stat-card-warning">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>${pendingFees.toFixed(2)}</h3>
              <p>Pending Fees</p>
              <span className="stat-trend">of ${totalFees.toFixed(2)} total</span>
            </div>
          </div>

          <div className="stat-card stat-card-info">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <h3>{todaySchedule.length}</h3>
              <p>Classes Today</p>
              <span className="stat-trend">{today}</span>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Today's Schedule */}
          <div className="card">
            <h2>📅 Today's Schedule</h2>
            {todaySchedule.length > 0 ? (
              <div className="schedule-list">
                {todaySchedule.map((item, index) => (
                  <div key={index} className="schedule-item">
                    <div className="schedule-time">
                      <strong>{item.start_time}</strong>
                      <span>to</span>
                      <strong>{item.end_time}</strong>
                    </div>
                    <div className="schedule-details">
                      <div className="schedule-subject">{item.subject_name}</div>
                      <div className="schedule-teacher">Teacher: {item.teacher_name}</div>
                      <div className="schedule-room">Room: {item.room_number || 'TBA'}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <p>No classes scheduled for today</p>
                <small>Enjoy your day! 😊</small>
              </div>
            )}
          </div>

          {/* Attendance Summary */}
          <div className="card">
            <h2>✓ My Attendance</h2>
            <div className="attendance-summary">
              <div className="attendance-chart">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  <path
                    className="circle-bg"
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="circle"
                    strokeDasharray={`${attendancePercentage}, 100`}
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="percentage">{attendancePercentage}%</text>
                </svg>
              </div>
              <div className="attendance-stats">
                <div className="attendance-stat">
                  <span className="stat-label">Present</span>
                  <span className="stat-value stat-present">{myAttendance?.present_days || 0} days</span>
                </div>
                <div className="attendance-stat">
                  <span className="stat-label">Absent</span>
                  <span className="stat-value stat-absent">{myAttendance?.absent_days || 0} days</span>
                </div>
                <div className="attendance-stat">
                  <span className="stat-label">Late</span>
                  <span className="stat-value stat-late">{myAttendance?.late_days || 0} days</span>
                </div>
                <div className="attendance-stat">
                  <span className="stat-label">Total</span>
                  <span className="stat-value">{myAttendance?.total_days || 0} days</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* My Grades */}
        <div className="card">
          <h2>📝 My Grades</h2>
          {myGrades.length > 0 ? (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Exam Type</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myGrades.map((grade, index) => {
                    const percentage = ((grade.marks_obtained / grade.total_marks) * 100).toFixed(1);
                    return (
                      <tr key={index}>
                        <td><strong>{grade.subject_name}</strong></td>
                        <td>{grade.exam_type || 'N/A'}</td>
                        <td>{grade.marks_obtained}/{grade.total_marks}</td>
                        <td>
                          <span className={`percentage-badge ${percentage >= 80 ? 'excellent' : percentage >= 60 ? 'good' : 'needs-improvement'}`}>
                            {percentage}%
                          </span>
                        </td>
                        <td><span className="grade-badge">{grade.grade || 'N/A'}</span></td>
                        <td>{grade.exam_date || 'N/A'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-data">
              <p>No grades recorded yet</p>
              <small>Grades will appear here once your teachers enter them</small>
            </div>
          )}
        </div>

        {/* Fee Status */}
        <div className="card">
          <h2>💰 Fee Status</h2>
          {myFees.length > 0 ? (
            <div className="fee-status">
              <div className="fee-overview">
                <div className="fee-overview-item">
                  <span className="fee-label">Total Fees</span>
                  <span className="fee-amount">${totalFees.toFixed(2)}</span>
                </div>
                <div className="fee-overview-item">
                  <span className="fee-label">Paid</span>
                  <span className="fee-amount fee-paid">${paidFees.toFixed(2)}</span>
                </div>
                <div className="fee-overview-item">
                  <span className="fee-label">Pending</span>
                  <span className="fee-amount fee-pending">${pendingFees.toFixed(2)}</span>
                </div>
              </div>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Fee Type</th>
                      <th>Amount</th>
                      <th>Paid</th>
                      <th>Balance</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myFees.map((fee, index) => (
                      <tr key={index}>
                        <td>{fee.fee_type}</td>
                        <td>KSh {fee.amount.toLocaleString()}</td>
                        <td>KSh {(fee.total_paid || 0).toLocaleString()}</td>
                        <td>KSh {(fee.balance || 0).toLocaleString()}</td>
                        <td>{fee.due_date || 'N/A'}</td>
                        <td><span className={`badge badge-${fee.status}`}>{fee.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>No fee records found</p>
            </div>
          )}
        </div>

        {/* Student Information */}
        <div className="card">
          <h2>👤 My Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Full Name</span>
              <span className="info-value">{studentInfo.first_name} {studentInfo.last_name}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Admission Number</span>
              <span className="info-value">{studentInfo.admission_number || user.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Roll Number</span>
              <span className="info-value">{studentInfo.roll_number}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Class</span>
              <span className="info-value">{studentInfo.class_name} {studentInfo.section}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Gender</span>
              <span className="info-value">{studentInfo.gender}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Date of Birth</span>
              <span className="info-value">{studentInfo.date_of_birth || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Blood Group</span>
              <span className="info-value">{studentInfo.blood_group || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{studentInfo.phone || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Parent Contact</span>
              <span className="info-value">{studentInfo.parent_phone || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Motivational Message */}
        <div className="card motivational-card">
          <h2>💪 Keep Going!</h2>
          <div className="motivational-content">
            {attendancePercentage >= 90 && (
              <p>🌟 Excellent attendance! Keep up the great work!</p>
            )}
            {averageGrade >= 80 && (
              <p>📚 Outstanding academic performance! You're doing amazing!</p>
            )}
            {attendancePercentage < 75 && (
              <p>⚠️ Your attendance needs improvement. Regular attendance is key to success!</p>
            )}
            {pendingFees > 0 && (
              <p>💰 Please remind your parents about pending fee payments.</p>
            )}
            {attendancePercentage >= 75 && averageGrade >= 60 && (
              <p>✨ You're on the right track! Stay focused and keep learning!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
