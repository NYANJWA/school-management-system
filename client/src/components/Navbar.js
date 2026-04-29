import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">School Management System</Link>
      </div>
      
      <div className="navbar-menu">
        <Link to="/" className="nav-link">Dashboard</Link>
        
        {user.role === 'admin' && (
          <>
            <Link to="/students" className="nav-link">Students</Link>
            <Link to="/teachers" className="nav-link">Teachers</Link>
            <Link to="/classes" className="nav-link">Classes</Link>
            <Link to="/attendance" className="nav-link">Attendance</Link>
            <Link to="/grades" className="nav-link">Grades</Link>
            <Link to="/timetable" className="nav-link">Timetable</Link>
            <Link to="/fees" className="nav-link">Fees</Link>
            <Link to="/admin/teacher-assignment" className="nav-link">Teacher Assignment</Link>
          </>
        )}
        
        {user.role === 'teacher' && (
          <>
            <Link to="/teacher-subjects" className="nav-link">My Subjects</Link>
            <Link to="/teacher-elearning" className="nav-link">E-Learning</Link>
            <Link to="/students" className="nav-link">Students</Link>
            <Link to="/classes" className="nav-link">Classes</Link>
            <Link to="/attendance" className="nav-link">Attendance</Link>
            <Link to="/grades" className="nav-link">Grades</Link>
            <Link to="/timetable" className="nav-link">Timetable</Link>
          </>
        )}
        
        {user.role === 'student' && (
          <>
            {/* Student menu items are handled in EnhancedStudentPortal */}
          </>
        )}
      </div>
      
      <div className="navbar-user">
        <span className="user-info">
          {user.username} ({user.role})
        </span>
        <button onClick={onLogout} className="btn btn-secondary btn-sm">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
