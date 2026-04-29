require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const db = require('./config/database');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const teacherSettingsRoutes = require('./routes/teacherSettings');
const classRoutes = require('./routes/classes');
const subjectRoutes = require('./routes/subjects');
const attendanceRoutes = require('./routes/attendance');
const gradeRoutes = require('./routes/grades');
const timetableRoutes = require('./routes/timetable');
const feeRoutes = require('./routes/fees');
const feeStructureRoutes = require('./routes/feeStructure');
const dashboardRoutes = require('./routes/dashboard');
const studentPortalRoutes = require('./routes/studentPortal');
const subjectRegistrationRoutes = require('./routes/subjectRegistrations');
const academicTermsRoutes = require('./routes/academicTerms');
const elearningRoutes = require('./routes/elearning');
const teacherSubjectsRoutes = require('./routes/teacherSubjects');
const nominalListRoutes = require('./routes/nominalList');
const disciplineRoutes = require('./routes/discipline');
const supportingStaffRoutes = require('./routes/supportingStaff');
const studentRequestsRoutes = require('./routes/studentRequests');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://10.20.204.35:3000',
    process.env.FRONTEND_URL || 'https://your-vercel-app.vercel.app' // Replace with your actual Vercel URL
  ],
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database
db.initialize();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teacher-settings', teacherSettingsRoutes); // Teacher settings routes
app.use('/api/teachers', teacherRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/fee-structure', feeStructureRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/student-portal', studentPortalRoutes);
app.use('/api/subject-registrations', subjectRegistrationRoutes);
app.use('/api/academic-terms', academicTermsRoutes);
app.use('/api/elearning', elearningRoutes);
app.use('/api/teacher-subjects', teacherSubjectsRoutes);
app.use('/api/nominal-list', nominalListRoutes);
app.use('/api/admin', teacherSubjectsRoutes); // Admin routes for teacher assignment
app.use('/api/discipline', disciplineRoutes); // Discipline system routes
app.use('/api/supporting-staff', supportingStaffRoutes); // Supporting staff routes
app.use('/api/student-requests', studentRequestsRoutes); // Student requests management routes

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'School Management System API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
  console.log(`Network access: http://10.20.204.35:${PORT}/api`);
});
