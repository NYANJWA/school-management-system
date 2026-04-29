const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get attendance records
router.get('/', authenticateToken, (req, res) => {
  const { class_id, date, student_id } = req.query;
  let query = `
    SELECT a.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           c.name as class_name
    FROM attendance a
    JOIN students s ON a.student_id = s.id
    LEFT JOIN classes c ON a.class_id = c.id
    WHERE s.status != 'deleted'
  `;
  const params = [];

  if (class_id) {
    query += ' AND a.class_id = ?';
    params.push(class_id);
  }

  if (date) {
    query += ' AND a.date = ?';
    params.push(date);
  }

  if (student_id) {
    query += ' AND a.student_id = ?';
    params.push(student_id);
  }

  query += ' ORDER BY a.date DESC, s.roll_number';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get student attendance summary
router.get('/student/:id', authenticateToken, (req, res) => {
  const { start_date, end_date } = req.query;
  let query = `
    SELECT 
      COUNT(*) as total_days,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
      SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
      SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days
    FROM attendance
    WHERE student_id = ?
  `;
  const params = [req.params.id];

  if (start_date) {
    query += ' AND date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND date <= ?';
    params.push(end_date);
  }

  db.get(query, params, (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(row);
  });
});

// Mark attendance
router.post('/', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const { student_id, class_id, date, status, remarks } = req.body;

  if (!student_id || !date || !status) {
    return res.status(400).json({ error: 'Student ID, date, and status required' });
  }

  // Check if attendance already exists
  db.get(
    'SELECT id FROM attendance WHERE student_id = ? AND date = ?',
    [student_id, date],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (existing) {
        // Update existing attendance
        db.run(
          'UPDATE attendance SET status = ?, remarks = ?, class_id = ?, marked_by = ? WHERE id = ?',
          [status, remarks, class_id, req.user.id, existing.id],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }
            res.json({ message: 'Attendance updated successfully' });
          }
        );
      } else {
        // Insert new attendance
        db.run(
          'INSERT INTO attendance (student_id, class_id, date, status, remarks, marked_by) VALUES (?, ?, ?, ?, ?, ?)',
          [student_id, class_id, date, status, remarks, req.user.id],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }
            res.status(201).json({
              message: 'Attendance marked successfully',
              attendanceId: this.lastID
            });
          }
        );
      }
    }
  );
});

// Bulk mark attendance
router.post('/bulk', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const { class_id, date, attendance_records } = req.body;

  if (!class_id || !date || !attendance_records || !Array.isArray(attendance_records)) {
    return res.status(400).json({ error: 'Class ID, date, and attendance records required' });
  }

  // First, delete existing attendance for this class and date
  db.run(
    'DELETE FROM attendance WHERE class_id = ? AND date = ?',
    [class_id, date],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Then insert new records
      const stmt = db.prepare(
        `INSERT INTO attendance (student_id, class_id, date, session, status, remarks, marked_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );

      let errors = 0;
      attendance_records.forEach(record => {
        stmt.run(
          [
            record.student_id, 
            class_id, 
            date, 
            record.session || 'morning', 
            record.status, 
            record.remarks, 
            req.user.id
          ],
          (err) => {
            if (err) {
              console.error('Error inserting attendance:', err);
              errors++;
            }
          }
        );
      });

      stmt.finalize((err) => {
        if (err || errors > 0) {
          return res.status(500).json({ error: 'Some attendance records failed to save' });
        }
        res.json({ message: 'Bulk attendance marked successfully' });
      });
    }
  );
});

module.exports = router;
