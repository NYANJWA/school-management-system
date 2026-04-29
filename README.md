# School Management System

A comprehensive school management system built with Node.js, Express, React, and SQLite.

## Features

### 🎯 Role-Based Dashboards
- **Admin Dashboard** - Complete system overview with statistics, charts, and management tools
- **Teacher Dashboard** - Teaching-focused interface with schedule, attendance, and grade management
- **Student Dashboard** - Personal portal with grades, attendance, schedule, and fee information
- Automatic routing based on user role
- Customized interface for each user type

### 📚 Kenyan Curriculum Integration
- **Competency-Based Curriculum (CBC)** structure
- **Four education levels** with unique subject codes:
  - Pre-Primary (PP-): 6 subjects
  - Lower-Primary (LP-): 10 subjects
  - Upper-Primary (UP-): 13 subjects
  - Junior Secondary (JS-): 14 subjects
- **Level-based subject filtering** - Students only see subjects for their education level
- **No duplicate subjects** - Unique codes prevent cross-level contamination
- **Manual subject registration** - Students select and register for their subjects
- **Automatic exam card generation** - Based on registered subjects
- **Automatic transcript generation** - Based on entered grades

### Student Management
- Add, edit, delete students
- **Unique student portal credentials** (admission number + password)
- **Auto-generate admission numbers and passwords**
- Student profiles with personal information
- Enrollment management
- Student search and filtering
- Parent/guardian information tracking

### Teacher Management
- Teacher profiles and credentials
- Subject assignments
- Teacher schedules

### Class Management
- Create and manage classes
- Assign teachers to classes
- Student enrollment in classes

### Attendance System
- Daily attendance tracking
- Attendance reports
- Student attendance history

### Grade Management
- Record and manage student grades
- Grade reports by subject
- Academic performance tracking

### Timetable Management
- Create class schedules
- Teacher timetables
- Period management

### Fee Management
- Fee structure setup
- Fee collection tracking
- Payment history
- Outstanding fees reports

### User Authentication
- Secure login system
- Role-based access (Admin, Teacher, Student)
- JWT authentication

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone the repository
2. Install dependencies:
```bash
npm run install-all
```

3. Configure environment variables:
   - Copy `.env` and update values as needed

4. Start the application:
```bash
npm run dev
```

The server will run on http://localhost:5000
The client will run on http://localhost:3000

## Default Login Credentials

**Admin:**
- Username: admin
- Password: admin123

**Teacher:**
- Username: teacher1
- Password: teacher123

**Admin:**
- Username: admin
- Password: admin123

**Teacher:**
- Username: teacher1
- Password: teacher123

**Student:**
- Students must be registered by admin first
- Login credentials are generated during student registration
- Format: Admission Number (e.g., STU20240001) / Generated Password

## Pre-configured Classes

The system comes with the following classes pre-configured based on the Kenyan Competency-Based Curriculum (CBC):

### Pre-Primary (PP- subjects)
- PLAY GROUP
- PP1 (Pre-Primary 1)
- PP2 (Pre-Primary 2)

### Lower-Primary (LP- subjects)
- G1 (Grade 1)
- G2 (Grade 2)
- G3 (Grade 3)

### Upper-Primary (UP- subjects)
- G4 (Grade 4)
- G5 (Grade 5)
- G6 (Grade 6)

### Junior Secondary (JS- subjects)
- G7 (Grade 7)
- G8 (Grade 8)
- G9 (Grade 9)

Each education level has unique subject codes to prevent duplication and ensure students only see subjects appropriate for their level.

## Role-Based Dashboards

The system features three separate dashboards:

### Admin Dashboard
- System statistics and overview
- Class distribution charts
- Attendance trends (7 days)
- Fee collection summary
- Quick management actions

### Teacher Dashboard
- Today's class schedule
- Classes overview
- Recent grades entered
- Quick teaching actions
- Teacher tips and reminders

### Student Dashboard
- Personal profile card
- **Unique login with admission number**
- Attendance summary with visual chart
- Complete grade history
- Today's class schedule
- Fee status and payment tracking
- **Subject registration system**
- **Automatic exam card generation**
- **Academic transcript with downloadable PDF**
- Motivational messages

Each user automatically sees their role-specific dashboard upon login.

## Student Portal Access

### Creating Student Credentials

When admitting a new student, admins create unique portal credentials:

1. **Admission Number** - Unique username (e.g., STU20240001)
   - Can be auto-generated or manually entered
   - Must be unique across all students

2. **Password** - Secure password for student login
   - Can be auto-generated (8-character secure password)
   - Or manually entered by admin

3. **Credentials Display** - After creation, admin receives:
   - Student name
   - Admission number
   - Password (shown only once)
   - Copy to clipboard option

4. **Share with Student** - Admin shares credentials with student/parent

### Student Login

Students login using:
- **Username:** Their admission number (e.g., STU20240001)
- **Password:** Password provided by admin

### Password Management

Admins can:
- Reset student passwords anytime
- Create portal access for existing students
- View student credentials (except password)

**See STUDENT_PORTAL_SYSTEM.md for complete documentation**

## API Endpoints

### Authentication
- POST `/api/auth/login` - User login
- POST `/api/auth/register` - Register new user

### Students
- GET `/api/students` - Get all students
- GET `/api/students/:id` - Get student by ID
- POST `/api/students` - Create new student
- PUT `/api/students/:id` - Update student
- DELETE `/api/students/:id` - Delete student

### Teachers
- GET `/api/teachers` - Get all teachers
- GET `/api/teachers/:id` - Get teacher by ID
- POST `/api/teachers` - Create new teacher
- PUT `/api/teachers/:id` - Update teacher
- DELETE `/api/teachers/:id` - Delete teacher

### Classes
- GET `/api/classes` - Get all classes
- GET `/api/classes/:id` - Get class by ID
- POST `/api/classes` - Create new class
- PUT `/api/classes/:id` - Update class
- DELETE `/api/classes/:id` - Delete class

### Attendance
- GET `/api/attendance` - Get attendance records
- POST `/api/attendance` - Mark attendance
- GET `/api/attendance/student/:id` - Get student attendance

### Grades
- GET `/api/grades` - Get all grades
- POST `/api/grades` - Add grade
- PUT `/api/grades/:id` - Update grade
- GET `/api/grades/student/:id` - Get student grades

### Timetable
- GET `/api/timetable` - Get timetable
- POST `/api/timetable` - Create timetable entry
- PUT `/api/timetable/:id` - Update timetable
- DELETE `/api/timetable/:id` - Delete timetable entry

### Fees
- GET `/api/fees` - Get fee records
- POST `/api/fees` - Create fee record
- PUT `/api/fees/:id` - Update fee record
- POST `/api/fees/payment` - Record payment

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: React, React Router
- **Authentication**: JWT
- **Styling**: CSS3

## License

MIT
