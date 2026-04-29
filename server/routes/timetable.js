const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get teacher's personal timetable
router.get('/teacher-schedule', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  // First get the teacher ID from user ID
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Get all timetable entries for this teacher
    const query = `
      SELECT 
        t.id,
        t.class_id,
        t.subject_id,
        t.day_of_week,
        t.start_time,
        t.end_time,
        t.room_number,
        t.academic_year,
        t.term,
        c.name as class_name,
        c.section as class_section,
        s.name as subject_name,
        s.code as subject_code
      FROM timetable t
      JOIN classes c ON t.class_id = c.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE t.teacher_id = ?
      ORDER BY 
        CASE t.day_of_week
          WHEN 'Monday' THEN 1
          WHEN 'Tuesday' THEN 2
          WHEN 'Wednesday' THEN 3
          WHEN 'Thursday' THEN 4
          WHEN 'Friday' THEN 5
          WHEN 'Saturday' THEN 6
          ELSE 7
        END,
        t.start_time
    `;

    db.all(query, [teacher.id], (err, rows) => {
      if (err) {
        console.error('Error fetching teacher timetable:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      res.json(rows);
    });
  });
});

// Get timetable
router.get('/', authenticateToken, (req, res) => {
  const { class_id, teacher_id, day_of_week, academic_year } = req.query;
  let query = `
    SELECT t.*, 
           c.name || ' ' || COALESCE(c.section, '') as class_name,
           sub.name as subject_name,
           tea.first_name || ' ' || tea.last_name as teacher_name
    FROM timetable t
    JOIN classes c ON t.class_id = c.id
    JOIN subjects sub ON t.subject_id = sub.id
    JOIN teachers tea ON t.teacher_id = tea.id
    WHERE 1=1
  `;
  const params = [];

  if (class_id) {
    query += ' AND t.class_id = ?';
    params.push(class_id);
  }

  if (teacher_id) {
    query += ' AND t.teacher_id = ?';
    params.push(teacher_id);
  }

  if (day_of_week) {
    query += ' AND t.day_of_week = ?';
    params.push(day_of_week);
  }

  if (academic_year) {
    query += ' AND t.academic_year = ?';
    params.push(academic_year);
  }

  query += ' ORDER BY t.day_of_week, t.start_time';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Create timetable entry
router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const {
    class_id, subject_id, teacher_id, day_of_week,
    start_time, end_time, room_number, academic_year
  } = req.body;

  if (!class_id || !subject_id || !teacher_id || !day_of_week || !start_time || !end_time) {
    return res.status(400).json({ error: 'All required fields must be provided' });
  }

  db.run(
    `INSERT INTO timetable (
      class_id, subject_id, teacher_id, day_of_week,
      start_time, end_time, room_number, academic_year
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room_number, academic_year],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({
        message: 'Timetable entry created successfully',
        timetableId: this.lastID
      });
    }
  );
});

// Update timetable entry
router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const {
    class_id, subject_id, teacher_id, day_of_week,
    start_time, end_time, room_number, academic_year
  } = req.body;

  db.run(
    `UPDATE timetable SET 
      class_id = ?, subject_id = ?, teacher_id = ?, day_of_week = ?,
      start_time = ?, end_time = ?, room_number = ?, academic_year = ?
    WHERE id = ?`,
    [class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room_number, academic_year, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Timetable entry not found' });
      }
      res.json({ message: 'Timetable entry updated successfully' });
    }
  );
});

// Delete timetable entry
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.run('DELETE FROM timetable WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Timetable entry not found' });
    }
    res.json({ message: 'Timetable entry deleted successfully' });
  });
});

module.exports = router;
