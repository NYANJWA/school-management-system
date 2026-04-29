import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="main-content">
      <div className="container">
        <h1>Dashboard</h1>
        <p className="welcome-text">Welcome back, {user.username}!</p>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon students">👨‍🎓</div>
            <div className="stat-info">
              <h3>{stats?.totalStudents || 0}</h3>
              <p>Total Students</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon teachers">👨‍🏫</div>
            <div className="stat-info">
              <h3>{stats?.totalTeachers || 0}</h3>
              <p>Total Teachers</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon classes">📚</div>
            <div className="stat-info">
              <h3>{stats?.totalClasses || 0}</h3>
              <p>Total Classes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon attendance">✓</div>
            <div className="stat-info">
              <h3>{stats?.todayAttendance?.present || 0}/{stats?.todayAttendance?.total || 0}</h3>
              <p>Today's Attendance</p>
            </div>
          </div>
        </div>

        {stats?.pendingFees && (
          <div className="card">
            <h2>Fee Summary</h2>
            <div className="fee-summary">
              <div className="fee-item">
                <span>Pending Fees:</span>
                <strong>{stats.pendingFees.count || 0} records</strong>
              </div>
              <div className="fee-item">
                <span>Total Amount Pending:</span>
                <strong>${(stats.pendingFees.total || 0).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <a href="/students" className="action-btn">
              <span className="action-icon">👨‍🎓</span>
              <span>Manage Students</span>
            </a>
            <a href="/attendance" className="action-btn">
              <span className="action-icon">✓</span>
              <span>Mark Attendance</span>
            </a>
            <a href="/grades" className="action-btn">
              <span className="action-icon">📝</span>
              <span>Enter Grades</span>
            </a>
            <a href="/fees" className="action-btn">
              <span className="action-icon">💰</span>
              <span>Manage Fees</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
