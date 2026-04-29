# School Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin",
    "email": "admin@school.com"
  }
}
```

### Register
```http
POST /auth/register
```

**Request Body:**
```json
{
  "username": "newuser",
  "password": "password123",
  "role": "teacher",
  "email": "user@school.com"
}
```

---

## Student Endpoints

### Get All Students
```http
GET /students
```

**Query Parameters:**
- `class_id` (optional) - Filter by class
- `status` (optional) - Filter by status (active/inactive)
- `search` (optional) - Search by name or roll number

### Get Student by ID
```http
GET /students/:id
```

### Create Student
```http
POST /students
```

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "date_of_birth": "2010-05-15",
  "gender": "Male",
  "address": "123 Main St",
  "phone": "555-0100",
  "parent_name": "Jane Doe",
  "parent_phone": "555-0101",
  "parent_email": "jane@example.com",
  "admission_date": "2024-01-15",
  "class_id": 1,
  "roll_number": "2024001",
  "blood_group": "O+",
  "status": "active"
}
```

### Update Student
```http
PUT /students/:id
```

### Delete Student
```http
DELETE /students/:id
```

---

## Teacher Endpoints

### Get All Teachers
```http
GET /teachers
```

**Query Parameters:**
- `status` (optional) - Filter by status
- `search` (optional) - Search by name or specialization

### Get Teacher by ID
```http
GET /teachers/:id
```

### Create Teacher
```http
POST /teachers
```

**Request Body:**
```json
{
  "first_name": "Sarah",
  "last_name": "Smith",
  "date_of_birth": "1985-03-20",
  "gender": "Female",
  "address": "456 Oak Ave",
  "phone": "555-0200",
  "email": "sarah@school.com",
  "qualification": "M.Ed",
  "experience_years": 10,
  "joining_date": "2020-08-01",
  "subject_specialization": "Mathematics",
  "salary": 50000,
  "status": "active"
}
```

### Update Teacher
```http
PUT /teachers/:id
```

### Delete Teacher
```http
DELETE /teachers/:id
```

---

## Class Endpoints

### Get All Classes
```http
GET /classes
```

**Query Parameters:**
- `academic_year` (optional) - Filter by academic year

### Get Class by ID
```http
GET /classes/:id
```

### Get Students in Class
```http
GET /classes/:id/students
```

### Create Class
```http
POST /classes
```

**Request Body:**
```json
{
  "name": "Grade 10",
  "section": "A",
  "grade_level": 10,
  "class_teacher_id": 1,
  "room_number": "101",
  "capacity": 40,
  "academic_year": "2024"
}
```

### Update Class
```http
PUT /classes/:id
```

### Delete Class
```http
DELETE /classes/:id
```

---

## Attendance Endpoints

### Get Attendance Records
```http
GET /attendance
```

**Query Parameters:**
- `class_id` (optional) - Filter by class
- `date` (optional) - Filter by date
- `student_id` (optional) - Filter by student

### Get Student Attendance Summary
```http
GET /attendance/student/:id
```

**Query Parameters:**
- `start_date` (optional)
- `end_date` (optional)

### Mark Attendance
```http
POST /attendance
```

**Request Body:**
```json
{
  "student_id": 1,
  "class_id": 1,
  "date": "2024-01-15",
  "status": "present",
  "remarks": ""
}
```

### Bulk Mark Attendance
```http
POST /attendance/bulk
```

**Request Body:**
```json
{
  "class_id": 1,
  "date": "2024-01-15",
  "attendance_records": [
    {
      "student_id": 1,
      "status": "present",
      "remarks": ""
    },
    {
      "student_id": 2,
      "status": "absent",
      "remarks": "Sick"
    }
  ]
}
```

---

## Grade Endpoints

### Get All Grades
```http
GET /grades
```

**Query Parameters:**
- `student_id` (optional)
- `class_id` (optional)
- `subject_id` (optional)
- `exam_type` (optional)
- `academic_year` (optional)

### Get Student Grades Summary
```http
GET /grades/student/:id
```

**Query Parameters:**
- `academic_year` (optional)

### Add Grade
```http
POST /grades
```

**Request Body:**
```json
{
  "student_id": 1,
  "subject_id": 1,
  "class_id": 1,
  "exam_type": "Midterm",
  "marks_obtained": 85,
  "total_marks": 100,
  "grade": "A",
  "remarks": "Excellent performance",
  "exam_date": "2024-01-20",
  "academic_year": "2024"
}
```

### Update Grade
```http
PUT /grades/:id
```

### Delete Grade
```http
DELETE /grades/:id
```

---

## Timetable Endpoints

### Get Timetable
```http
GET /timetable
```

**Query Parameters:**
- `class_id` (optional)
- `teacher_id` (optional)
- `day_of_week` (optional)
- `academic_year` (optional)

### Create Timetable Entry
```http
POST /timetable
```

**Request Body:**
```json
{
  "class_id": 1,
  "subject_id": 1,
  "teacher_id": 1,
  "day_of_week": "Monday",
  "start_time": "09:00",
  "end_time": "10:00",
  "room_number": "101",
  "academic_year": "2024"
}
```

### Update Timetable Entry
```http
PUT /timetable/:id
```

### Delete Timetable Entry
```http
DELETE /timetable/:id
```

---

## Fee Endpoints

### Get All Fees
```http
GET /fees
```

**Query Parameters:**
- `student_id` (optional)
- `status` (optional) - pending/partial/paid
- `academic_year` (optional)

### Get Fee by ID
```http
GET /fees/:id
```

### Get Fee Payments
```http
GET /fees/:id/payments
```

### Create Fee Record
```http
POST /fees
```

**Request Body:**
```json
{
  "student_id": 1,
  "fee_type": "Tuition",
  "amount": 5000,
  "due_date": "2024-02-01",
  "status": "pending",
  "academic_year": "2024"
}
```

### Update Fee Record
```http
PUT /fees/:id
```

### Record Payment
```http
POST /fees/payment
```

**Request Body:**
```json
{
  "fee_id": 1,
  "amount_paid": 5000,
  "payment_date": "2024-01-25",
  "payment_method": "Cash",
  "transaction_id": "TXN123456",
  "remarks": "Full payment"
}
```

### Delete Fee Record
```http
DELETE /fees/:id
```

---

## Dashboard Endpoints

### Get Dashboard Statistics
```http
GET /dashboard/stats
```

**Response:**
```json
{
  "totalStudents": 150,
  "totalTeachers": 20,
  "totalClasses": 12,
  "todayAttendance": {
    "total": 150,
    "present": 145,
    "absent": 5
  },
  "pendingFees": {
    "count": 25,
    "total": 125000
  }
}
```

### Get Class Distribution
```http
GET /dashboard/class-distribution
```

### Get Attendance Trends
```http
GET /dashboard/attendance-trends
```

### Get Fee Summary
```http
GET /dashboard/fee-summary
```

---

## Subjects Endpoint

### Get All Subjects
```http
GET /subjects
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Mathematics",
    "code": "MATH101",
    "description": null
  }
]
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Database error"
}
```

---

## Role-Based Access Control

### Admin Role
- Full access to all endpoints
- Can create, read, update, and delete all resources

### Teacher Role
- Can manage students, attendance, and grades
- Cannot delete students or manage teachers
- Cannot access fee management

### Student Role
- Read-only access to their own data
- Can view grades, attendance, and timetable

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production use, consider implementing rate limiting using packages like `express-rate-limit`.

---

## Testing the API

You can test the API using tools like:
- **Postman** - Import the endpoints and test
- **cURL** - Command-line testing
- **Thunder Client** (VS Code extension)

Example cURL request:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

## Notes

- All dates should be in ISO format (YYYY-MM-DD)
- All times should be in 24-hour format (HH:MM)
- Numeric values for marks, fees, etc. can include decimals
- The API uses SQLite database, which is created automatically on first run
