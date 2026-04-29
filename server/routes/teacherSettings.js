const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/teachers');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'teacher-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
    }
  }
});

// Get teacher profile
router.get('/profile', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  db.get('SELECT * FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error fetching teacher profile:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Don't send sensitive information
    delete teacher.salary;
    
    res.json(teacher);
  });
});

// Upload profile photo
router.post('/upload-photo', authenticateToken, authorizeRoles('teacher'), upload.single('profileImage'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Get teacher ID
  db.get('SELECT id, photo_url FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Delete old photo if it exists
    if (teacher.photo_url) {
      const oldPhotoPath = path.join(__dirname, '../../', teacher.photo_url);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update database with new photo URL
    const photoUrl = `/uploads/teachers/${req.file.filename}`;
    
    db.run(
      'UPDATE teachers SET photo_url = ? WHERE id = ?',
      [photoUrl, teacher.id],
      (err) => {
        if (err) {
          console.error('Error updating photo URL:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        res.json({
          message: 'Profile photo uploaded successfully',
          photo_url: photoUrl
        });
      }
    );
  });
});

// Remove profile photo
router.delete('/remove-photo', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  db.get('SELECT id, photo_url FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Delete photo file if it exists
    if (teacher.photo_url) {
      const photoPath = path.join(__dirname, '../../', teacher.photo_url);
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }

    // Update database
    db.run(
      'UPDATE teachers SET photo_url = NULL WHERE id = ?',
      [teacher.id],
      (err) => {
        if (err) {
          console.error('Error removing photo:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        res.json({ message: 'Profile photo removed successfully' });
      }
    );
  });
});

// Change password
router.post('/change-password', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  // Validate new password
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long' });
  }

  if (!/[A-Z]/.test(newPassword)) {
    return res.status(400).json({ error: 'New password must contain at least one uppercase letter' });
  }

  if (!/[a-z]/.test(newPassword)) {
    return res.status(400).json({ error: 'New password must contain at least one lowercase letter' });
  }

  if (!/[0-9]/.test(newPassword)) {
    return res.status(400).json({ error: 'New password must contain at least one number' });
  }

  // Get user from database
  db.get('SELECT * FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      console.error('Error fetching user:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    bcrypt.compare(currentPassword, user.password, (err, isMatch) => {
      if (err) {
        console.error('Error comparing passwords:', err);
        return res.status(500).json({ error: 'Server error' });
      }

      if (!isMatch) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
        if (err) {
          console.error('Error hashing password:', err);
          return res.status(500).json({ error: 'Server error' });
        }

        // Update password in database
        db.run(
          'UPDATE users SET password = ? WHERE id = ?',
          [hashedPassword, req.user.id],
          (err) => {
            if (err) {
              console.error('Error updating password:', err);
              return res.status(500).json({ error: 'Database error' });
            }

            res.json({ message: 'Password changed successfully' });
          }
        );
      });
    });
  });
});

// Update teacher profile information
router.put('/profile', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { first_name, last_name, phone, email, address, qualification, subject_specialization } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    const updates = [];
    const values = [];

    if (first_name) {
      updates.push('first_name = ?');
      values.push(first_name);
    }
    if (last_name) {
      updates.push('last_name = ?');
      values.push(last_name);
    }
    if (phone) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (email) {
      updates.push('email = ?');
      values.push(email);
    }
    if (address) {
      updates.push('address = ?');
      values.push(address);
    }
    if (qualification) {
      updates.push('qualification = ?');
      values.push(qualification);
    }
    if (subject_specialization) {
      updates.push('subject_specialization = ?');
      values.push(subject_specialization);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(teacher.id);

    db.run(
      `UPDATE teachers SET ${updates.join(', ')} WHERE id = ?`,
      values,
      (err) => {
        if (err) {
          console.error('Error updating profile:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        res.json({ message: 'Profile updated successfully' });
      }
    );
  });
});

module.exports = router;
