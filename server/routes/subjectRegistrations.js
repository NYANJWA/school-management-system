const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get available subjects for a class (filtered by student's grade level)
router.get('/available/:classId', authenticateToken, (req, res) => {
  const { classId } = req.params;
  
  // First get the class's grade level
  db.get(
    'SELECT grade_level FROM classes WHERE id = ?',
    [classId],
    (classErr, classInfo) => {
      if (classErr) {
        console.error('Error fetching class info:', classErr);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!classInfo || !classInfo.grade_level) {
        return res.status(404).json({ error: 'Class not found or grade level not set' });
      }
      
      // Get subjects that match the class's grade level
      db.all(
        `SELECT DISTINCT s.id, s.name, s.code, s.is_mandatory, s.grade_level,
                (SELECT CASE WHEN tt.teacher_id IS NOT NULL THEN 1 ELSE 0 END
                 FROM timetable tt
                 WHERE tt.class_id = ? AND tt.subject_id = s.id
                 LIMIT 1) as has_teacher,
                (SELECT t.first_name || ' ' || t.last_name
                 FROM timetable tt
                 JOIN teachers t ON tt.teacher_id = t.id
                 WHERE tt.class_id = ? AND tt.subject_id = s.id
                 LIMIT 1) as teacher_name
         FROM subjects s
         WHERE s.grade_level = ?
         ORDER BY s.is_mandatory DESC, s.code`,
        [classId, classId, classInfo.grade_level],
        (err, subjects) => {
          if (err) {
            console.error('Error fetching available subjects:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.json(subjects);
        }
      );
    }
  );
});

// Get student's current subject registrations
router.get('/student/:studentId', authenticateToken, (req, res) => {
  const { studentId } = req.params;
  const { termId } = req.query;
  
  let query = `
    SELECT DISTINCT ssr.id, ssr.subject_id, ssr.academic_term_id, ssr.registration_date, ssr.status,
           s.name as subject_name, s.code as subject_code, s.is_mandatory, s.grade_level,
           at.name as term_name, at.academic_year,
           (SELECT CASE WHEN tt.teacher_id IS NOT NULL THEN 1 ELSE 0 END
            FROM timetable tt 
            WHERE tt.class_id = ssr.class_id AND tt.subject_id = s.id 
            LIMIT 1) as has_teacher,
           (SELECT t.first_name || ' ' || t.last_name
            FROM timetable tt
            JOIN teachers t ON tt.teacher_id = t.id
            WHERE tt.class_id = ssr.class_id AND tt.subject_id = s.id 
            LIMIT 1) as teacher_name
    FROM student_subject_registrations ssr
    JOIN subjects s ON ssr.subject_id = s.id
    JOIN academic_terms at ON ssr.academic_term_id = at.id
    WHERE ssr.student_id = ?
  `;
  
  const params = [studentId];
  
  if (termId) {
    query += ' AND ssr.academic_term_id = ?';
    params.push(termId);
  }
  
  query += ' ORDER BY s.code';
  
  db.all(query, params, (err, registrations) => {
    if (err) {
      console.error('Error fetching student registrations:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(registrations);
  });
});

// Get current academic term
router.get('/current-term', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM academic_terms WHERE is_current = 1 ORDER BY created_at DESC LIMIT 1',
    [],
    (err, term) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!term) {
        return res.status(404).json({ error: 'No current academic term found' });
      }
      res.json(term);
    }
  );
});

// Get all academic terms
router.get('/terms', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM academic_terms ORDER BY academic_year DESC, start_date DESC',
    [],
    (err, terms) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(terms);
    }
  );
});

// Register student for a subject
router.post('/register', authenticateToken, (req, res) => {
  const { studentId, subjectId, classId, academicTermId } = req.body;
  
  if (!studentId || !subjectId || !classId || !academicTermId) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  // Get class grade level and subject grade level to verify they match
  db.get(
    `SELECT c.grade_level as class_grade_level, s.grade_level as subject_grade_level
     FROM classes c, subjects s
     WHERE c.id = ? AND s.id = ?`,
    [classId, subjectId],
    (checkErr, levels) => {
      if (checkErr) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!levels) {
        return res.status(400).json({ error: 'Class or subject not found' });
      }
      
      if (levels.class_grade_level !== levels.subject_grade_level) {
        return res.status(400).json({ 
          error: 'Subject not available for this class grade level' 
        });
      }
      
      // Check if already registered
      db.get(
        'SELECT id FROM student_subject_registrations WHERE student_id = ? AND subject_id = ? AND academic_term_id = ?',
        [studentId, subjectId, academicTermId],
        (regErr, existing) => {
          if (regErr) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          if (existing) {
            return res.status(400).json({ error: 'Student already registered for this subject in this term' });
          }
          
          // Register the student
          db.run(
            `INSERT INTO student_subject_registrations 
             (student_id, subject_id, class_id, academic_term_id, status) 
             VALUES (?, ?, ?, ?, 'active')`,
            [studentId, subjectId, classId, academicTermId],
            function(insertErr) {
              if (insertErr) {
                return res.status(500).json({ error: 'Failed to register for subject' });
              }
              
              res.status(201).json({
                message: 'Successfully registered for subject',
                registrationId: this.lastID
              });
            }
          );
        }
      );
    }
  );
});

// Unregister student from a subject (now allows both mandatory and optional)
router.delete('/unregister/:registrationId', authenticateToken, (req, res) => {
  const { registrationId } = req.params;
  
  // Check if the registration exists
  db.get(
    `SELECT ssr.id, s.name as subject_name
     FROM student_subject_registrations ssr
     JOIN subjects s ON ssr.subject_id = s.id
     WHERE ssr.id = ?`,
    [registrationId],
    (err, registration) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!registration) {
        return res.status(404).json({ error: 'Registration not found' });
      }
      
      // Delete the registration (now allows both mandatory and optional subjects)
      db.run(
        'DELETE FROM student_subject_registrations WHERE id = ?',
        [registrationId],
        function(deleteErr) {
          if (deleteErr) {
            return res.status(500).json({ error: 'Failed to unregister from subject' });
          }
          
          if (this.changes === 0) {
            return res.status(404).json({ error: 'Registration not found' });
          }
          
          res.json({ message: 'Successfully unregistered from subject' });
        }
      );
    }
  );
});

// Get registration statistics for admin
router.get('/statistics', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const { termId, classId } = req.query;
  
  let query = `
    SELECT 
      COUNT(DISTINCT ssr.student_id) as total_students,
      COUNT(ssr.id) as total_registrations,
      s.name as subject_name,
      s.code as subject_code,
      COUNT(ssr.id) as registration_count
    FROM student_subject_registrations ssr
    JOIN subjects s ON ssr.subject_id = s.id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (termId) {
    query += ' AND ssr.academic_term_id = ?';
    params.push(termId);
  }
  
  if (classId) {
    query += ' AND ssr.class_id = ?';
    params.push(classId);
  }
  
  query += ' GROUP BY s.id, s.name, s.code ORDER BY registration_count DESC';
  
  db.all(query, params, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(stats);
  });
});

// Auto-register all students in a class for mandatory subjects (admin only)
router.post('/auto-register-class', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { classId, academicTermId } = req.body;
  
  if (!classId || !academicTermId) {
    return res.status(400).json({ error: 'Class ID and Academic Term ID are required' });
  }
  
  // Get class grade level
  db.get(
    'SELECT grade_level FROM classes WHERE id = ?',
    [classId],
    (classErr, classInfo) => {
      if (classErr) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!classInfo || !classInfo.grade_level) {
        return res.status(404).json({ error: 'Class not found or grade level not set' });
      }
      
      // Get all students in the class
      db.all(
        'SELECT id FROM students WHERE class_id = ? AND status = "active"',
        [classId],
        (studErr, students) => {
          if (studErr) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          if (students.length === 0) {
            return res.status(404).json({ error: 'No active students found in this class' });
          }
          
          // Get mandatory subjects for the class's grade level
          db.all(
            `SELECT id FROM subjects WHERE grade_level = ? AND is_mandatory = 1`,
            [classInfo.grade_level],
            (subjErr, subjects) => {
              if (subjErr) {
                return res.status(500).json({ error: 'Database error' });
              }
              
              if (subjects.length === 0) {
                return res.status(404).json({ error: 'No mandatory subjects found for this grade level' });
              }
              
              let totalRegistrations = 0;
              let processedCount = 0;
              const totalOperations = students.length * subjects.length;
              
              students.forEach(student => {
                subjects.forEach(subject => {
                  db.run(
                    `INSERT OR IGNORE INTO student_subject_registrations 
                     (student_id, subject_id, class_id, academic_term_id, status) 
                     VALUES (?, ?, ?, ?, 'active')`,
                    [student.id, subject.id, classId, academicTermId],
                    function(regErr) {
                      processedCount++;
                      if (!regErr && this.changes > 0) {
                        totalRegistrations++;
                      }
                      
                      if (processedCount === totalOperations) {
                        res.json({
                          message: 'Auto-registration completed',
                          studentsProcessed: students.length,
                          subjectsProcessed: subjects.length,
                          newRegistrations: totalRegistrations
                        });
                      }
                    }
                  );
                });
              });
            }
          );
        }
      );
    }
  );
});

module.exports = router;