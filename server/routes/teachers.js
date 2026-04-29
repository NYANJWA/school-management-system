const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all teachers (exclude deleted ones)
router.get('/', authenticateToken, (req, res) => {
  const { status, search } = req.query;
  let query = `
    SELECT t.*, u.username as teaching_number 
    FROM teachers t
    LEFT JOIN users u ON t.user_id = u.id
    WHERE t.status != 'deleted'
  `;
  const params = [];

  if (status) {
    query += ' AND t.status = ?';
    params.push(status);
  }

  if (search) {
    query += ' AND (t.first_name LIKE ? OR t.last_name LIKE ? OR t.subject_specialization LIKE ? OR u.username LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY t.first_name, t.last_name';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get teacher by ID
router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    `SELECT t.*, u.username as teaching_number 
     FROM teachers t
     LEFT JOIN users u ON t.user_id = u.id
     WHERE t.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Teacher not found' });
      }
      res.json(row);
    }
  );
});

// Get subjects taught by a teacher
router.get('/:id/subjects', authenticateToken, (req, res) => {
  const query = `
    SELECT DISTINCT
      s.id as subject_id,
      s.name as subject_name,
      s.code as subject_code,
      c.id as class_id,
      c.name as class_name,
      c.section as class_section,
      c.grade_level,
      COUNT(DISTINCT tt.id) as periods_per_week
    FROM timetable tt
    JOIN subjects s ON tt.subject_id = s.id
    JOIN classes c ON tt.class_id = c.id
    WHERE tt.teacher_id = ?
    GROUP BY s.id, s.name, s.code, c.id, c.name, c.section, c.grade_level
    ORDER BY c.grade_level, c.name, s.name
  `;

  db.all(query, [req.params.id], (err, rows) => {
    if (err) {
      console.error('Error fetching teacher subjects:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Create teacher
router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const {
    first_name, last_name, date_of_birth, gender, address, phone, email,
    qualification, experience_years, joining_date, subject_specialization,
    salary, status
  } = req.body;

  if (!first_name || !last_name || !phone || !email) {
    return res.status(400).json({ error: 'First name, last name, phone, and email required' });
  }

  // Generate Teaching Number (format: TCH-YYYY-XXXX)
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  const teachingNumber = `TCH-${year}-${randomNum}`;
  
  // Generate a random password
  const bcrypt = require('bcryptjs');
  const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();
  const hashedPassword = bcrypt.hashSync(tempPassword, 10);

  // Check if teaching number already exists (unlikely but possible)
  db.get('SELECT id FROM users WHERE username = ?', [teachingNumber], (err, existing) => {
    if (existing) {
      // Regenerate if exists
      return res.status(500).json({ error: 'Teaching number conflict. Please try again.' });
    }

    // First, create user account with teaching number as username
    db.run(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [teachingNumber, hashedPassword, 'teacher'],
      function(userErr) {
        if (userErr) {
          return res.status(500).json({ error: 'Error creating user account' });
        }

        const userId = this.lastID;

        // Then create teacher record
        db.run(
          `INSERT INTO teachers (
            user_id, first_name, last_name, date_of_birth, gender, address, phone, email,
            qualification, experience_years, joining_date, subject_specialization,
            salary, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId, first_name, last_name, date_of_birth, gender, address, phone, email,
            qualification, experience_years, joining_date, subject_specialization,
            salary, status || 'active'
          ],
          function(err) {
            if (err) {
              // Rollback: delete the user if teacher creation fails
              db.run('DELETE FROM users WHERE id = ?', [userId]);
              return res.status(500).json({ error: 'Database error' });
            }
            res.status(201).json({
              message: 'Teacher created successfully',
              teacherId: this.lastID,
              loginCredentials: {
                teachingNumber: teachingNumber,
                password: tempPassword,
                note: 'Please save these credentials and share them with the teacher. They should change the password after first login.'
              }
            });
          }
        );
      }
    );
  });
});

// Update teacher
router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const {
    first_name, last_name, date_of_birth, gender, address, phone, email,
    qualification, experience_years, joining_date, subject_specialization,
    salary, status
  } = req.body;

  db.run(
    `UPDATE teachers SET 
      first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
      address = ?, phone = ?, email = ?, qualification = ?,
      experience_years = ?, joining_date = ?, subject_specialization = ?,
      salary = ?, status = ?
    WHERE id = ?`,
    [
      first_name, last_name, date_of_birth, gender, address, phone, email,
      qualification, experience_years, joining_date, subject_specialization,
      salary, status,
      req.params.id
    ],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Teacher not found' });
      }
      res.json({ message: 'Teacher updated successfully' });
    }
  );
});

// Soft delete teacher (mark as deleted, disable user account)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  // First get the teacher to find their user_id
  db.get('SELECT user_id FROM teachers WHERE id = ?', [req.params.id], (err, teacher) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Mark teacher as deleted
    db.run(
      'UPDATE teachers SET status = ? WHERE id = ?',
      ['deleted', req.params.id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        // Also disable the user account if it exists
        if (teacher.user_id) {
          db.run(
            'UPDATE users SET role = ? WHERE id = ?',
            ['deleted', teacher.user_id],
            (err) => {
              if (err) {
                console.error('Error disabling user account:', err);
              }
            }
          );
        }

        // Remove teacher from all timetable assignments
        db.run(
          'UPDATE timetable SET teacher_id = NULL WHERE teacher_id = ?',
          [req.params.id],
          (err) => {
            if (err) {
              console.error('Error removing teacher from timetable:', err);
            }
          }
        );

        // Remove teacher from timetable assignments
        db.run(
          'UPDATE timetable SET teacher_id = NULL WHERE teacher_id = ?',
          [req.params.id],
          (err) => {
            if (err) {
              console.error('Error removing teacher from timetable assignments:', err);
            }
          }
        );

        res.json({ 
          message: 'Teacher deleted successfully. The teacher account has been disabled and removed from all assignments.' 
        });
      }
    );
  });
});

module.exports = router;
