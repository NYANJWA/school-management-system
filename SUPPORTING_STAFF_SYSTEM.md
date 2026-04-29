# Supporting Staff Management System

## Overview
Complete system for managing non-teaching staff members (security guards, cleaners, drivers, maintenance workers, etc.) in the school.

## Features

### 1. Staff Management
- ✅ Add new supporting staff members
- ✅ Edit existing staff information
- ✅ Delete staff records
- ✅ Activate/Deactivate staff status
- ✅ Profile image upload (JPG, PNG - max 5MB)

### 2. Staff Information
Each staff member has:
- **Basic Info**: Staff number, first name, last name
- **Contact**: Email, phone, address
- **Employment**: Position, department, hire date, salary
- **Personal**: ID number, date of birth, gender
- **Status**: Active/Inactive
- **Profile Image**: Optional photo

### 3. Filtering & Search
- Filter by status (Active/Inactive)
- Filter by department
- Search by name, staff number, or position

### 4. Security
- Only administrators can access this module
- All operations require authentication
- Profile images stored securely in uploads/staff/

## Database Schema

```sql
CREATE TABLE supporting_staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  staff_number VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  id_number VARCHAR(20) UNIQUE,
  position VARCHAR(100) NOT NULL,
  department VARCHAR(100),
  date_of_birth DATE,
  gender VARCHAR(10),
  address TEXT,
  hire_date DATE NOT NULL,
  salary DECIMAL(10, 2),
  status VARCHAR(20) DEFAULT 'active',
  profile_image VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### GET /api/supporting-staff
Get all supporting staff with optional filters
- Query params: status, department, search
- Auth: Admin only

### GET /api/supporting-staff/:id
Get single staff member details
- Auth: Admin only

### POST /api/supporting-staff
Add new staff member
- Body: multipart/form-data (includes profile_image file)
- Auth: Admin only

### PUT /api/supporting-staff/:id
Update staff member
- Body: multipart/form-data (includes profile_image file)
- Auth: Admin only

### DELETE /api/supporting-staff/:id
Delete staff member (also deletes profile image)
- Auth: Admin only

### GET /api/supporting-staff/meta/departments
Get list of all departments
- Auth: Admin only

## Usage

### For Administrators

1. **Access the Module**
   - Navigate to "Supporting Staff" in the admin menu

2. **Add New Staff**
   - Click "Add New Staff" button
   - Fill in required fields (marked with *)
   - Upload profile image (optional)
   - Click "Add Staff"

3. **Edit Staff**
   - Click "Edit" button on any staff row
   - Update information
   - Click "Update Staff"

4. **Change Status**
   - Click "Activate" or "Deactivate" button
   - Staff status changes immediately

5. **Delete Staff**
   - Click "Delete" button
   - Confirm deletion
   - Staff record and profile image are permanently removed

6. **Filter & Search**
   - Use status dropdown to filter active/inactive staff
   - Use department dropdown to filter by department
   - Use search box to find staff by name, number, or position

## Common Positions
- Security Guard
- Cleaner
- Driver
- Maintenance Worker
- Gardener
- Cook
- Librarian Assistant
- Lab Assistant
- Office Assistant

## Common Departments
- Security
- Maintenance
- Transport
- Catering
- Cleaning
- Administration

## File Structure

```
server/
├── routes/
│   └── supportingStaff.js          # API routes
├── migrations/
│   └── create_supporting_staff_table.js  # Database migration
uploads/
└── staff/                          # Profile images storage
client/
└── src/
    └── components/
        └── SupportingStaff.js      # Frontend component
```

## Notes

- Staff numbers must be unique
- Email and ID numbers must be unique if provided
- Profile images are optional but recommended
- Salary information is stored but not displayed in the main table
- Inactive staff are retained in the system for record-keeping
- All timestamps are automatically managed

## Future Enhancements (Optional)
- Attendance tracking for supporting staff
- Leave management
- Performance reviews
- Payroll integration
- Document management (contracts, certificates)
- Shift scheduling
