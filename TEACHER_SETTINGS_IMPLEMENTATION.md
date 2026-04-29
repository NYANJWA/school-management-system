# Teacher Settings Implementation

## Overview
Added a comprehensive settings page for teachers to manage their account, including password changes and profile image uploads.

## Features Implemented

### 1. Profile Image Management
- **Upload Profile Image**: Teachers can upload their profile picture (JPG, PNG, GIF)
- **Image Preview**: Real-time preview before uploading
- **Remove Image**: Option to remove existing profile picture
- **File Validation**: 
  - Maximum size: 5MB
  - Allowed formats: JPEG, JPG, PNG, GIF
  - Recommended: Square images (400x400px)

### 2. Password Management
- **Change Password**: Secure password change functionality
- **Current Password Verification**: Requires current password before changing
- **Password Requirements**:
  - Minimum 8 characters
  - At least one uppercase letter (A-Z)
  - At least one lowercase letter (a-z)
  - At least one number (0-9)
- **Real-time Validation**: Visual feedback on password requirements
- **Confirmation**: Must confirm new password

### 3. Security Features
- **Authentication**: All routes protected with JWT authentication
- **Role Authorization**: Only teachers can access their settings
- **Password Hashing**: Passwords hashed with bcrypt (10 rounds)
- **File Security**: Uploaded files stored in secure directory
- **Old File Cleanup**: Previous profile images deleted when new ones uploaded

## Files Created/Modified

### Frontend
- **Created**: `client/src/components/TeacherSettings.js`
  - Profile image upload/remove functionality
  - Password change form with validation
  - Two-tab interface (Profile Image, Change Password)
  - Security tips section

### Backend
- **Created**: `server/routes/teacherSettings.js`
  - GET `/api/teachers/profile` - Get teacher profile
  - POST `/api/teachers/upload-photo` - Upload profile image
  - DELETE `/api/teachers/remove-photo` - Remove profile image
  - POST `/api/teachers/change-password` - Change password
  - PUT `/api/teachers/profile` - Update profile information

### Configuration
- **Modified**: `server/index.js`
  - Added teacher settings routes
  - Added static file serving for uploads
  - Installed multer middleware for file uploads

- **Modified**: `client/src/App.js`
  - Added route for `/teacher-settings`
  - Imported TeacherSettings component

- **Modified**: `client/src/components/TeacherLayout.js`
  - Added "Settings" menu item in sidebar

- **Modified**: `.gitignore`
  - Added `uploads/` to ignore uploaded files

### Dependencies
- **Installed**: `multer` - For handling multipart/form-data file uploads

## Directory Structure
```
uploads/
└── teachers/
    └── teacher-{timestamp}-{random}.{ext}
```

## API Endpoints

### Get Teacher Profile
```
GET /api/teachers/profile
Authorization: Bearer {token}
Role: teacher

Response:
{
  "id": 1,
  "user_id": 2,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@school.com",
  "phone": "1234567890",
  "photo_url": "/uploads/teachers/teacher-123456.jpg",
  ...
}
```

### Upload Profile Photo
```
POST /api/teachers/upload-photo
Authorization: Bearer {token}
Role: teacher
Content-Type: multipart/form-data

Body:
- profileImage: File

Response:
{
  "message": "Profile photo uploaded successfully",
  "photo_url": "/uploads/teachers/teacher-123456.jpg"
}
```

### Remove Profile Photo
```
DELETE /api/teachers/remove-photo
Authorization: Bearer {token}
Role: teacher

Response:
{
  "message": "Profile photo removed successfully"
}
```

### Change Password
```
POST /api/teachers/change-password
Authorization: Bearer {token}
Role: teacher

Body:
{
  "currentPassword": "OldPass123",
  "newPassword": "NewPass123"
}

Response:
{
  "message": "Password changed successfully"
}
```

## Usage Instructions

### For Teachers:
1. Login to the teacher portal
2. Click "Settings" in the sidebar menu
3. **To change profile image**:
   - Click "Profile Image" tab
   - Click "Choose Image" button
   - Select an image file
   - Click "Upload Image" to save
   - Or click "Remove Image" to delete current photo
4. **To change password**:
   - Click "Change Password" tab
   - Enter current password
   - Enter new password (must meet requirements)
   - Confirm new password
   - Click "Change Password" button

### For Administrators:
- No additional setup required
- Teachers can manage their own settings
- Profile images stored in `uploads/teachers/` directory
- Images automatically deleted when replaced or removed

## Security Considerations

1. **Authentication**: All endpoints require valid JWT token
2. **Authorization**: Only teachers can access their own settings
3. **Password Security**: 
   - Current password verified before change
   - New passwords must meet complexity requirements
   - Passwords hashed with bcrypt
4. **File Security**:
   - File type validation (images only)
   - File size limit (5MB)
   - Unique filenames prevent conflicts
   - Old files cleaned up automatically
5. **Data Privacy**: Sensitive fields (salary) excluded from responses

## Database Changes
No schema changes required. Uses existing columns:
- `teachers.photo_url` - Stores profile image path
- `users.password` - Stores hashed password

## Testing Checklist
- [ ] Teacher can upload profile image
- [ ] Image preview works correctly
- [ ] File size validation works (>5MB rejected)
- [ ] File type validation works (non-images rejected)
- [ ] Teacher can remove profile image
- [ ] Old images deleted when new ones uploaded
- [ ] Teacher can change password
- [ ] Current password verification works
- [ ] Password requirements enforced
- [ ] Password confirmation validation works
- [ ] Settings menu appears in sidebar
- [ ] Only teachers can access settings
- [ ] Profile images display correctly throughout system

## Future Enhancements
- Image cropping/resizing functionality
- Two-factor authentication
- Email verification for password changes
- Profile information editing (name, phone, etc.)
- Activity log for security events
- Password strength meter
- Profile completion percentage
