const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all classes
router.get('/', authenticateToken, (req, res) => {
  const { academic_year } = req.query;
  let query = `
    SELECT c.*, 
           t.first_name || ' ' || t.last_name as teacher_name,
           COUNT(DISTINCT s.id) as student_count
    FROM classes c
    LEFT JOIN teachers t ON c.class_teacher_id = t.id
    LEFT JOIN students s ON c.id = s.class_id
    WHERE 1=1
  `;
  const params = [];

  if (academic_year) {
    query += ' AND c.academic_year = ?';
    params.push(academic_year);
  }

  query += ' GROUP BY c.id ORDER BY c.grade_level, c.name, c.section';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get class by ID
router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    `SELECT c.*, 
            t.first_name || ' ' || t.last_name as teacher_name
     FROM classes c
     LEFT JOIN teachers t ON c.class_teacher_id = t.id
     WHERE c.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Class not found' });
      }
      res.json(row);
    }
  );
});

// Get students in a class
router.get('/:id/students', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM students WHERE class_id = ? ORDER BY roll_number, first_name',
    [req.params.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Create class
router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, section, grade_level, class_teacher_id, room_number, capacity, academic_year } = req.body;

  if (!name || !grade_level) {
    return res.status(400).json({ error: 'Name and grade level required' });
  }

  db.run(
    `INSERT INTO classes (name, section, grade_level, class_teacher_id, room_number, capacity, academic_year)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, section, grade_level, class_teacher_id, room_number, capacity, academic_year],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({
        message: 'Class created successfully',
        classId: this.lastID
      });
    }
  );
});

// Update class
router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, section, grade_level, class_teacher_id, room_number, capacity, academic_year } = req.body;

  db.run(
    `UPDATE classes SET 
      name = ?, section = ?, grade_level = ?, class_teacher_id = ?,
      room_number = ?, capacity = ?, academic_year = ?
    WHERE id = ?`,
    [name, section, grade_level, class_teacher_id, room_number, capacity, academic_year, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Class not found' });
      }
      res.json({ message: 'Class updated successfully' });
    }
  );
});

// Delete class
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.run('DELETE FROM classes WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Class not found' });
    }
    res.json({ message: 'Class deleted successfully' });
  });
});

module.exports = router;
