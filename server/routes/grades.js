const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all grades
router.get('/', authenticateToken, (req, res) => {
  const { student_id, class_id, subject_id, exam_type, academic_year } = req.query;
  
  // If user is a teacher, get their teacher ID first
  if (req.user.role === 'teacher') {
    db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
      if (err) {
        console.error('Error finding teacher:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!teacher) {
        return res.status(404).json({ error: 'Teacher profile not found' });
      }
      
      // Fetch only grades entered by this teacher
      fetchGradesWithFilter(req, res, { ...req.query, teacher_id: teacher.id });
    });
  } else {
    // Admin can see all grades
    fetchGradesWithFilter(req, res, req.query);
  }
});

function fetchGradesWithFilter(req, res, filters) {
  const { student_id, class_id, subject_id, exam_type, academic_year, teacher_id } = filters;
  
  let query = `
    SELECT g.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           sub.name as subject_name,
           c.name as class_name,
           t.first_name || ' ' || t.last_name as entered_by
    FROM grades g
    JOIN students s ON g.student_id = s.id
    JOIN subjects sub ON g.subject_id = sub.id
    LEFT JOIN classes c ON g.class_id = c.id
    LEFT JOIN teachers t ON g.teacher_id = t.id
    WHERE s.status != 'deleted'
  `;
  const params = [];

  if (student_id) {
    query += ' AND g.student_id = ?';
    params.push(student_id);
  }

  if (class_id) {
    query += ' AND g.class_id = ?';
    params.push(class_id);
  }

  if (subject_id) {
    query += ' AND g.subject_id = ?';
    params.push(subject_id);
  }

  if (exam_type) {
    query += ' AND g.exam_type = ?';
    params.push(exam_type);
  }

  if (academic_year) {
    query += ' AND g.academic_year = ?';
    params.push(academic_year);
  }

  // Filter by teacher_id if provided (for teachers to see only their grades)
  if (teacher_id) {
    query += ' AND g.teacher_id = ?';
    params.push(teacher_id);
  }

  query += ' ORDER BY g.exam_date DESC, s.roll_number';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching grades:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
}

// Get student grades summary
router.get('/student/:id', authenticateToken, (req, res) => {
  const { academic_year } = req.query;
  let query = `
    SELECT 
      sub.name as subject_name,
      AVG(g.marks_obtained * 100.0 / g.total_marks) as average_percentage,
      COUNT(*) as exam_count
    FROM grades g
    JOIN subjects sub ON g.subject_id = sub.id
    JOIN students s ON g.student_id = s.id
    WHERE g.student_id = ? AND s.status != 'deleted'
  `;
  const params = [req.params.id];

  if (academic_year) {
    query += ' AND g.academic_year = ?';
    params.push(academic_year);
  }

  query += ' GROUP BY sub.id, sub.name ORDER BY sub.name';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Add grade
router.post('/', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const {
    student_id, subject_id, class_id, exam_type,
    marks_obtained, total_marks, grade, remarks, exam_date, academic_year
  } = req.body;

  if (!student_id || !subject_id || marks_obtained === undefined || !total_marks) {
    return res.status(400).json({ error: 'Student ID, subject ID, marks obtained, and total marks required' });
  }

  // Get teacher_id if user is a teacher
  if (req.user.role === 'teacher') {
    db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
      if (err) {
        console.error('Error finding teacher:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!teacher) {
        return res.status(404).json({ error: 'Teacher profile not found' });
      }

      insertGrade(req, res, teacher.id);
    });
  } else {
    // Admin doesn't need teacher_id
    insertGrade(req, res, null);
  }
});

function insertGrade(req, res, teacher_id) {
  const {
    student_id, subject_id, class_id, exam_type,
    marks_obtained, total_marks, grade, remarks, exam_date, academic_year
  } = req.body;

  db.run(
    `INSERT INTO grades (
      student_id, subject_id, class_id, exam_type,
      marks_obtained, total_marks, grade, remarks, exam_date, academic_year, teacher_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      student_id, subject_id, class_id, exam_type,
      marks_obtained, total_marks, grade, remarks, exam_date, academic_year, teacher_id
    ],
    function(err) {
      if (err) {
        console.error('Error inserting grade:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({
        message: 'Grade added successfully',
        gradeId: this.lastID
      });
    }
  );
}

// Update grade
router.put('/:id', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const {
    student_id, subject_id, class_id, exam_type,
    marks_obtained, total_marks, grade, remarks, exam_date, academic_year
  } = req.body;

  // If user is a teacher, verify they own this grade
  if (req.user.role === 'teacher') {
    db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
      if (err) {
        console.error('Error finding teacher:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!teacher) {
        return res.status(404).json({ error: 'Teacher profile not found' });
      }

      // Check if this grade belongs to the teacher
      db.get('SELECT teacher_id FROM grades WHERE id = ?', [req.params.id], (err, gradeRecord) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (!gradeRecord) {
          return res.status(404).json({ error: 'Grade not found' });
        }
        
        if (gradeRecord.teacher_id !== teacher.id) {
          return res.status(403).json({ error: 'You can only edit grades you entered' });
        }

        updateGrade(req, res);
      });
    });
  } else {
    // Admin can update any grade
    updateGrade(req, res);
  }
});

function updateGrade(req, res) {
  const {
    student_id, subject_id, class_id, exam_type,
    marks_obtained, total_marks, grade, remarks, exam_date, academic_year
  } = req.body;

  db.run(
    `UPDATE grades SET 
      student_id = ?, subject_id = ?, class_id = ?, exam_type = ?,
      marks_obtained = ?, total_marks = ?, grade = ?, remarks = ?,
      exam_date = ?, academic_year = ?
    WHERE id = ?`,
    [
      student_id, subject_id, class_id, exam_type,
      marks_obtained, total_marks, grade, remarks, exam_date, academic_year,
      req.params.id
    ],
    function(err) {
      if (err) {
        console.error('Error updating grade:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Grade not found' });
      }
      res.json({ message: 'Grade updated successfully' });
    }
  );
}

// Delete grade
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  // If user is a teacher, verify they own this grade
  if (req.user.role === 'teacher') {
    db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
      if (err) {
        console.error('Error finding teacher:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!teacher) {
        return res.status(404).json({ error: 'Teacher profile not found' });
      }

      // Check if this grade belongs to the teacher
      db.get('SELECT teacher_id FROM grades WHERE id = ?', [req.params.id], (err, gradeRecord) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (!gradeRecord) {
          return res.status(404).json({ error: 'Grade not found' });
        }
        
        if (gradeRecord.teacher_id !== teacher.id) {
          return res.status(403).json({ error: 'You can only delete grades you entered' });
        }

        deleteGrade(req, res);
      });
    });
  } else {
    // Admin can delete any grade
    deleteGrade(req, res);
  }
});

function deleteGrade(req, res) {
  db.run('DELETE FROM grades WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      console.error('Error deleting grade:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Grade not found' });
    }
    res.json({ message: 'Grade deleted successfully' });
  });
}

module.exports = router;
