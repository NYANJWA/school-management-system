const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get assignments for student (only for registered subjects)
router.get('/assignments', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id, class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get current academic term
    db.get('SELECT id FROM academic_terms WHERE is_current = 1', [], (termErr, currentTerm) => {
      if (termErr || !currentTerm) {
        return res.status(404).json({ error: 'No current academic term found' });
      }

      // Get assignments only for subjects the student is registered for
      db.all(
        `SELECT 
          a.*,
          s.name as subject_name,
          s.code as subject_code,
          asub.id as submission_id,
          asub.submission_date as submitted_at,
          asub.marks_obtained,
          CASE 
            WHEN asub.marks_obtained IS NOT NULL THEN 'graded'
            WHEN asub.id IS NOT NULL THEN 'submitted'
            WHEN datetime(a.due_date) < datetime('now') THEN 'late'
            ELSE 'pending'
          END as submission_status
         FROM assignments a
         JOIN subjects s ON a.subject_id = s.id
         JOIN student_subject_registrations ssr ON (
           ssr.student_id = ? AND 
           ssr.subject_id = a.subject_id AND 
           ssr.class_id = a.class_id AND 
           ssr.academic_term_id = ? AND 
           ssr.status = 'active'
         )
         LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = ?
         WHERE a.class_id = ? AND a.status = 'active'
         ORDER BY a.due_date ASC`,
        [student.id, currentTerm.id, student.id, student.class_id],
        (err, rows) => {
          if (err) {
            console.error('Error fetching assignments:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.json(rows);
        }
      );
    });
  });
});

// Submit assignment
router.post('/assignments/:id/submit', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { id } = req.params;
  const { submission_file, submission_text } = req.body;

  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if already submitted
    db.get(
      'SELECT id FROM assignment_submissions WHERE assignment_id = ? AND student_id = ?',
      [id, student.id],
      (err, existing) => {
        if (existing) {
          return res.status(400).json({ error: 'Assignment already submitted' });
        }

        // Insert submission
        db.run(
          `INSERT INTO assignment_submissions (assignment_id, student_id, submission_text, submission_file, submission_date)
           VALUES (?, ?, ?, ?, datetime('now'))`,
          [id, student.id, submission_text, submission_file],
          function(err) {
            if (err) {
              console.error('Error submitting assignment:', err);
              return res.status(500).json({ error: 'Database error' });
            }
            res.status(201).json({
              message: 'Assignment submitted successfully',
              submissionId: this.lastID
            });
          }
        );
      }
    );
  });
});

// Get CATs for student (only for registered subjects)
router.get('/cats', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id, class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get current academic term
    db.get('SELECT id FROM academic_terms WHERE is_current = 1', [], (termErr, currentTerm) => {
      if (termErr || !currentTerm) {
        return res.status(404).json({ error: 'No current academic term found' });
      }

      // Get CATs only for subjects the student is registered for
      db.all(
        `SELECT 
          c.*,
          s.name as subject_name,
          s.code as subject_code,
          g.marks_obtained,
          CASE 
            WHEN g.marks_obtained IS NOT NULL THEN 'graded'
            WHEN datetime(c.test_date) < datetime('now') THEN 'completed'
            ELSE 'pending'
          END as status
         FROM cats c
         JOIN subjects s ON c.subject_id = s.id
         JOIN student_subject_registrations ssr ON (
           ssr.student_id = ? AND 
           ssr.subject_id = c.subject_id AND 
           ssr.class_id = c.class_id AND 
           ssr.academic_term_id = ? AND 
           ssr.status = 'active'
         )
         LEFT JOIN grades g ON c.id = g.cat_id AND g.student_id = ?
         WHERE c.class_id = ? AND c.status = 'active'
         ORDER BY c.test_date DESC`,
        [student.id, currentTerm.id, student.id, student.class_id],
        (err, rows) => {
          if (err) {
            console.error('Error fetching CATs:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.json(rows);
        }
      );
    });
  });
});

// Get notes for student (only for registered subjects)
router.get('/notes', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id, class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get current academic term
    db.get('SELECT id FROM academic_terms WHERE is_current = 1', [], (termErr, currentTerm) => {
      if (termErr || !currentTerm) {
        return res.status(404).json({ error: 'No current academic term found' });
      }

      // Get notes only for subjects the student is registered for
      db.all(
        `SELECT 
          n.*,
          s.name as subject_name,
          s.code as subject_code,
          t.first_name || ' ' || t.last_name as teacher_name
         FROM notes n
         JOIN subjects s ON n.subject_id = s.id
         JOIN student_subject_registrations ssr ON (
           ssr.student_id = ? AND 
           ssr.subject_id = n.subject_id AND 
           ssr.class_id = n.class_id AND 
           ssr.academic_term_id = ? AND 
           ssr.status = 'active'
         )
         LEFT JOIN teachers t ON n.teacher_id = t.id
         WHERE n.class_id = ? AND n.status = 'active'
         ORDER BY n.created_at DESC`,
        [student.id, currentTerm.id, student.class_id],
        (err, rows) => {
          if (err) {
            console.error('Error fetching notes:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          res.json(rows);
        }
      );
    });
  });
});

// Teacher routes - Get my assignments
router.get('/teacher/my-assignments', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.all(
      `SELECT a.*, c.name as class_name, c.section, s.name as subject_name, s.code as subject_code,
              (SELECT COUNT(*) FROM assignment_submissions asub WHERE asub.assignment_id = a.id) as submission_count
       FROM assignments a
       JOIN classes c ON a.class_id = c.id
       JOIN subjects s ON a.subject_id = s.id
       WHERE a.teacher_id = ?
       ORDER BY a.due_date DESC`,
      [teacher.id],
      (err, rows) => {
        if (err) {
          console.error('Error fetching teacher assignments:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Teacher routes - Get my CATs
router.get('/teacher/my-cats', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.all(
      `SELECT c.*, cl.name as class_name, cl.section, s.name as subject_name, s.code as subject_code
       FROM cats c
       JOIN classes cl ON c.class_id = cl.id
       JOIN subjects s ON c.subject_id = s.id
       WHERE c.teacher_id = ?
       ORDER BY c.test_date DESC`,
      [teacher.id],
      (err, rows) => {
        if (err) {
          console.error('Error fetching teacher CATs:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Teacher routes - Get my notes
router.get('/teacher/my-notes', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.all(
      `SELECT n.*, c.name as class_name, c.section, s.name as subject_name, s.code as subject_code
       FROM notes n
       JOIN classes c ON n.class_id = c.id
       JOIN subjects s ON n.subject_id = s.id
       WHERE n.teacher_id = ?
       ORDER BY n.created_at DESC`,
      [teacher.id],
      (err, rows) => {
        if (err) {
          console.error('Error fetching teacher notes:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Teacher routes - Delete assignment
router.delete('/teacher/assignments/:id', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Verify ownership
    db.get('SELECT id FROM assignments WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, assignment) => {
      if (err || !assignment) {
        return res.status(404).json({ error: 'Assignment not found or unauthorized' });
      }

      db.run('DELETE FROM assignments WHERE id = ?', [id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Assignment deleted successfully' });
      });
    });
  });
});

// Teacher routes - Delete CAT
router.delete('/teacher/cats/:id', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.get('SELECT id FROM cats WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, cat) => {
      if (err || !cat) {
        return res.status(404).json({ error: 'CAT not found or unauthorized' });
      }

      db.run('DELETE FROM cats WHERE id = ?', [id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'CAT deleted successfully' });
      });
    });
  });
});

// Teacher routes - Delete note
router.delete('/teacher/notes/:id', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.get('SELECT id FROM notes WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, note) => {
      if (err || !note) {
        return res.status(404).json({ error: 'Note not found or unauthorized' });
      }

      db.run('DELETE FROM notes WHERE id = ?', [id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Note deleted successfully' });
      });
    });
  });
});

// Teacher routes - Create assignment
router.post('/teacher/assignments', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { class_id, subject_id, title, description, due_date, total_marks, attachment_url } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.run(
      `INSERT INTO assignments (class_id, subject_id, teacher_id, title, description, due_date, total_marks, attachment_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [class_id, subject_id, teacher.id, title, description, due_date, total_marks, attachment_url],
      function(err) {
        if (err) {
          console.error('Error creating assignment:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'Assignment created successfully',
          assignmentId: this.lastID
        });
      }
    );
  });
});

// Teacher routes - Create CAT
router.post('/teacher/cats', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { class_id, subject_id, title, description, test_date, duration, total_marks, attachment_url } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.run(
      `INSERT INTO cats (class_id, subject_id, teacher_id, title, description, test_date, duration, total_marks, attachment_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [class_id, subject_id, teacher.id, title, description, test_date, duration, total_marks, attachment_url],
      function(err) {
        if (err) {
          console.error('Error creating CAT:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'CAT created successfully',
          catId: this.lastID
        });
      }
    );
  });
});

// Teacher routes - Upload notes
router.post('/teacher/notes', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { class_id, subject_id, title, description, category, attachment_url } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    db.run(
      `INSERT INTO notes (class_id, subject_id, teacher_id, title, description, category, attachment_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [class_id, subject_id, teacher.id, title, description, category, attachment_url],
      function(err) {
        if (err) {
          console.error('Error uploading notes:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'Notes uploaded successfully',
          noteId: this.lastID
        });
      }
    );
  });
});

// Teacher routes - Get submissions for assignment
router.get('/teacher/assignments/:id/submissions', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;

  console.log(`Teacher ${req.user.id} requesting submissions for assignment ${id}`);

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Database error finding teacher:', err);
      return res.status(500).json({ error: 'Database error finding teacher' });
    }
    
    if (!teacher) {
      console.log(`No teacher record found for user ${req.user.id}`);
      return res.status(404).json({ error: 'Teacher profile not found. Please contact administrator.' });
    }

    console.log(`Found teacher ID: ${teacher.id}`);

    // Verify assignment belongs to teacher
    db.get('SELECT id, title FROM assignments WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, assignment) => {
      if (err) {
        console.error('Database error finding assignment:', err);
        return res.status(500).json({ error: 'Database error finding assignment' });
      }
      
      if (!assignment) {
        console.log(`Assignment ${id} not found or not owned by teacher ${teacher.id}`);
        return res.status(404).json({ error: 'Assignment not found or you don\'t have permission to view it' });
      }

      console.log(`Found assignment: ${assignment.title}`);

      // Get submissions with student details
      db.all(
        `SELECT 
          asub.*,
          s.first_name || ' ' || s.last_name as student_name,
          u.username as admission_number,
          c.name as class_name,
          sub.name as subject_name,
          a.total_marks
         FROM assignment_submissions asub
         JOIN students s ON asub.student_id = s.id
         JOIN users u ON s.user_id = u.id
         JOIN classes c ON s.class_id = c.id
         JOIN assignments a ON asub.assignment_id = a.id
         JOIN subjects sub ON a.subject_id = sub.id
         WHERE asub.assignment_id = ?
         ORDER BY asub.submission_date DESC`,
        [id],
        (err, rows) => {
          if (err) {
            console.error('Error fetching submissions:', err);
            return res.status(500).json({ error: 'Database error fetching submissions' });
          }
          
          console.log(`Found ${rows.length} submissions for assignment ${id}`);
          res.json(rows);
        }
      );
    });
  });
});

// Teacher routes - Get submissions for CAT
router.get('/teacher/cats/:id/submissions', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;

  console.log(`Teacher ${req.user.id} requesting submissions for CAT ${id}`);

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Database error finding teacher:', err);
      return res.status(500).json({ error: 'Database error finding teacher' });
    }
    
    if (!teacher) {
      console.log(`No teacher record found for user ${req.user.id}`);
      return res.status(404).json({ error: 'Teacher profile not found. Please contact administrator.' });
    }

    console.log(`Found teacher ID: ${teacher.id}`);

    // Verify CAT belongs to teacher
    db.get('SELECT id, title FROM cats WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, cat) => {
      if (err) {
        console.error('Database error finding CAT:', err);
        return res.status(500).json({ error: 'Database error finding CAT' });
      }
      
      if (!cat) {
        console.log(`CAT ${id} not found or not owned by teacher ${teacher.id}`);
        return res.status(404).json({ error: 'CAT not found or you don\'t have permission to view it' });
      }

      console.log(`Found CAT: ${cat.title}`);

      // Get submissions with student details
      db.all(
        `SELECT 
          csub.*,
          s.first_name || ' ' || s.last_name as student_name,
          u.username as admission_number,
          c.name as class_name,
          sub.name as subject_name,
          cat.total_marks
         FROM cat_submissions csub
         JOIN students s ON csub.student_id = s.id
         JOIN users u ON s.user_id = u.id
         JOIN classes c ON s.class_id = c.id
         JOIN cats cat ON csub.cat_id = cat.id
         JOIN subjects sub ON cat.subject_id = sub.id
         WHERE csub.cat_id = ?
         ORDER BY csub.submission_date DESC`,
        [id],
        (err, rows) => {
          if (err) {
            console.error('Error fetching CAT submissions:', err);
            return res.status(500).json({ error: 'Database error fetching CAT submissions' });
          }
          
          console.log(`Found ${rows.length} submissions for CAT ${id}`);
          res.json(rows);
        }
      );
    });
  });
});

// Teacher routes - Extend assignment deadline
router.put('/teacher/assignments/:id/extend', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;
  const { new_due_date, extension_reason } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Verify assignment belongs to teacher
    db.get('SELECT * FROM assignments WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, assignment) => {
      if (err || !assignment) {
        return res.status(404).json({ error: 'Assignment not found or unauthorized' });
      }

      // Update assignment deadline
      db.run(
        'UPDATE assignments SET due_date = ?, extension_reason = ? WHERE id = ?',
        [new_due_date, extension_reason, id],
        function(err) {
          if (err) {
            console.error('Error extending assignment deadline:', err);
            return res.status(500).json({ error: 'Database error' });
          }

          if (this.changes === 0) {
            return res.status(404).json({ error: 'Assignment not found' });
          }

          res.json({
            message: 'Assignment deadline extended successfully',
            new_due_date: new_due_date,
            extension_reason: extension_reason
          });
        }
      );
    });
  });
});

// Teacher routes - Extend CAT deadline
router.put('/teacher/cats/:id/extend', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;
  const { new_test_date, extension_reason } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Verify CAT belongs to teacher
    db.get('SELECT * FROM cats WHERE id = ? AND teacher_id = ?', [id, teacher.id], (err, cat) => {
      if (err || !cat) {
        return res.status(404).json({ error: 'CAT not found or unauthorized' });
      }

      // Update CAT test date
      db.run(
        'UPDATE cats SET test_date = ?, extension_reason = ? WHERE id = ?',
        [new_test_date, extension_reason, id],
        function(err) {
          if (err) {
            console.error('Error extending CAT deadline:', err);
            return res.status(500).json({ error: 'Database error' });
          }

          if (this.changes === 0) {
            return res.status(404).json({ error: 'CAT not found' });
          }

          res.json({
            message: 'CAT deadline extended successfully',
            new_test_date: new_test_date,
            extension_reason: extension_reason
          });
        }
      );
    });
  });
});

// Teacher routes - Grade submission
router.put('/teacher/submissions/:id/grade', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { id } = req.params;
  const { marks_obtained } = req.body;

  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err || !teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    // Update submission grade (works for both assignment and CAT submissions)
    db.run(
      'UPDATE assignment_submissions SET marks_obtained = ? WHERE id = ?',
      [marks_obtained, id],
      function(err) {
        if (err) {
          // Try CAT submissions table if assignment submissions fails
          db.run(
            'UPDATE cat_submissions SET marks_obtained = ? WHERE id = ?',
            [marks_obtained, id],
            function(err) {
              if (err) {
                console.error('Error grading submission:', err);
                return res.status(500).json({ error: 'Database error' });
              }

              if (this.changes === 0) {
                return res.status(404).json({ error: 'Submission not found' });
              }

              res.json({
                message: 'Submission graded successfully',
                marks_obtained: marks_obtained
              });
            }
          );
        } else {
          if (this.changes === 0) {
            return res.status(404).json({ error: 'Submission not found' });
          }

          res.json({
            message: 'Submission graded successfully',
            marks_obtained: marks_obtained
          });
        }
      }
    );
  });
});

module.exports = router;
