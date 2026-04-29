const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Get student financial summary
router.get('/financials/summary', authenticateToken, authorizeRoles('student'), (req, res) => {
  // Get student record by user_id
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.get(
      `SELECT 
        SUM(f.amount) as total_billed,
        SUM(COALESCE(fp_sum.total_paid, 0)) as total_paid,
        SUM(f.amount - COALESCE(fp_sum.total_paid, 0)) as balance
       FROM fees f
       LEFT JOIN (
         SELECT fee_id, SUM(amount_paid) as total_paid
         FROM fee_payments
         GROUP BY fee_id
       ) fp_sum ON f.id = fp_sum.fee_id
       WHERE f.student_id = ?`,
      [student.id],
      (err, summary) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({
          total_billed: summary.total_billed || 0,
          total_paid: summary.total_paid || 0,
          balance: summary.balance || 0
        });
      }
    );
  });
});

// Get fee statement
router.get('/financials/statement', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.all(
      `SELECT f.*, 
              COALESCE(SUM(fp.amount_paid), 0) as total_paid,
              (f.amount - COALESCE(SUM(fp.amount_paid), 0)) as balance
       FROM fees f
       LEFT JOIN fee_payments fp ON f.id = fp.fee_id
       WHERE f.student_id = ?
       GROUP BY f.id
       ORDER BY f.due_date DESC`,
      [student.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Get payment receipts
router.get('/financials/receipts', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.all(
      `SELECT fp.*, f.fee_type, f.amount as fee_amount
       FROM fee_payments fp
       JOIN fees f ON fp.fee_id = f.id
       WHERE f.student_id = ?
       ORDER BY fp.payment_date DESC`,
      [student.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Get household fees (all fees for siblings)
router.get('/financials/household', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT parent_phone FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get all students with same parent phone
    db.all(
      `SELECT s.id, s.first_name, s.last_name, s.roll_number,
              SUM(f.amount) as total_billed,
              SUM(COALESCE(fp_sum.total_paid, 0)) as total_paid,
              SUM(f.amount - COALESCE(fp_sum.total_paid, 0)) as balance
       FROM students s
       LEFT JOIN fees f ON s.id = f.student_id
       LEFT JOIN (
         SELECT fee_id, SUM(amount_paid) as total_paid
         FROM fee_payments
         GROUP BY fee_id
       ) fp_sum ON f.id = fp_sum.fee_id
       WHERE s.parent_phone = ?
       GROUP BY s.id`,
      [student.parent_phone],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Get registered subjects
router.get('/academics/subjects', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id, class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (!student.class_id) {
      return res.json([]);
    }

    db.all(
      `SELECT DISTINCT s.id as subject_id, s.name as subject_name, s.code as subject_code,
              (SELECT t.first_name || ' ' || t.last_name
               FROM timetable tt
               JOIN teachers t ON tt.teacher_id = t.id
               WHERE tt.class_id = ? AND tt.subject_id = s.id
               LIMIT 1) as teacher_name,
              (SELECT CASE WHEN tt.teacher_id IS NOT NULL THEN 1 ELSE 0 END
               FROM timetable tt
               WHERE tt.class_id = ? AND tt.subject_id = s.id
               LIMIT 1) as has_teacher
       FROM subjects s
       JOIN class_curriculum cc ON s.id = cc.subject_id
       WHERE cc.class_id = ? AND cc.is_mandatory = 1
       ORDER BY s.code`,
      [student.class_id, student.class_id, student.class_id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Get exam card (based on registered subjects)
router.get('/academics/exam-card', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get(
    `SELECT s.*, c.name as class_name, c.section, c.grade_level,
            u.username as admission_number
     FROM students s
     LEFT JOIN classes c ON s.class_id = c.id
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.user_id = ?`,
    [req.user.id],
    (err, student) => {
      if (err || !student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      // Get current academic term
      db.get(
        'SELECT id, name, academic_year FROM academic_terms WHERE is_current = 1',
        [],
        (termErr, currentTerm) => {
          if (termErr || !currentTerm) {
            return res.status(404).json({ error: 'No current academic term found' });
          }

          // Get registered subjects for current term with teacher assignments from timetable
          db.all(
            `SELECT DISTINCT s.name as subject_name, s.code as subject_code,
                    (SELECT t.first_name || ' ' || t.last_name 
                     FROM timetable tt
                     JOIN teachers t ON tt.teacher_id = t.id 
                     WHERE tt.subject_id = s.id AND tt.class_id = ssr.class_id 
                     LIMIT 1) as teacher_name,
                    (SELECT cc.is_mandatory 
                     FROM class_curriculum cc 
                     WHERE cc.subject_id = s.id AND cc.class_id = ssr.class_id 
                     LIMIT 1) as is_mandatory,
                    ssr.registration_date
             FROM student_subject_registrations ssr
             JOIN subjects s ON ssr.subject_id = s.id
             WHERE ssr.student_id = ? AND ssr.academic_term_id = ? AND ssr.status = 'active'
             ORDER BY s.code`,
            [student.id, currentTerm.id],
            (err, subjects) => {
              if (err) {
                return res.status(500).json({ error: 'Database error' });
              }
              res.json({ 
                student, 
                subjects,
                term: currentTerm,
                generated_date: new Date().toISOString()
              });
            }
          );
        }
      );
    }
  );
});

// Get transcript (grades for all registered subjects)
router.get('/academics/transcript', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get(
    `SELECT s.*, c.name as class_name, c.section, c.grade_level,
            u.username as admission_number
     FROM students s
     LEFT JOIN classes c ON s.class_id = c.id
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.user_id = ?`,
    [req.user.id],
    (err, student) => {
      if (err || !student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      // Get all grades grouped by academic year and term
      db.all(
        `SELECT g.*, s.name as subject_name, s.code as subject_code,
                g.academic_year, g.exam_type, g.marks_obtained, g.total_marks, g.grade, g.exam_date
         FROM grades g
         JOIN subjects s ON g.subject_id = s.id
         WHERE g.student_id = ?
         ORDER BY g.academic_year DESC, g.exam_date DESC, s.code`,
        [student.id],
        (err, grades) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          // Group grades by academic year
          const gradesByYear = {};
          grades.forEach(grade => {
            const year = grade.academic_year || new Date().getFullYear();
            if (!gradesByYear[year]) {
              gradesByYear[year] = [];
            }
            gradesByYear[year].push(grade);
          });

          // Calculate statistics
          const totalSubjects = new Set(grades.map(g => g.subject_id)).size;
          const averageGrade = grades.length > 0 
            ? (grades.reduce((sum, g) => sum + (g.marks_obtained / g.total_marks * 100), 0) / grades.length).toFixed(2)
            : 0;

          res.json({ 
            student,
            grades: gradesByYear,
            statistics: {
              total_subjects: totalSubjects,
              total_exams: grades.length,
              average_percentage: averageGrade
            },
            generated_date: new Date().toISOString()
          });
        }
      );
    }
  );
});

// Submit leave request
router.post('/requests/leave', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { leave_type, start_date, end_date, reason, supporting_document } = req.body;

  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.run(
      `INSERT INTO leave_requests (student_id, leave_type, start_date, end_date, reason, supporting_document, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [student.id, leave_type, start_date, end_date, reason, supporting_document, 'pending'],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'Leave request submitted successfully',
          requestId: this.lastID
        });
      }
    );
  });
});

// Get leave requests
router.get('/requests/leave', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.all(
      'SELECT * FROM leave_requests WHERE student_id = ? ORDER BY created_at DESC',
      [student.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Submit withdrawal request
router.post('/requests/withdrawal', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { reason, withdrawal_date, supporting_document } = req.body;

  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.run(
      `INSERT INTO withdrawal_requests (student_id, reason, withdrawal_date, supporting_document, status)
       VALUES (?, ?, ?, ?, ?)`,
      [student.id, reason, withdrawal_date, supporting_document, 'pending'],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'Withdrawal request submitted successfully',
          requestId: this.lastID
        });
      }
    );
  });
});

// Get withdrawal requests
router.get('/requests/withdrawal', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.all(
      'SELECT * FROM withdrawal_requests WHERE student_id = ? ORDER BY created_at DESC',
      [student.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Change password
router.post('/settings/change-password', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'Current and new password required' });
  }

  // Get user
  db.get('SELECT * FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    bcrypt.compare(current_password, user.password, (err, isMatch) => {
      if (err || !isMatch) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const hashedPassword = bcrypt.hashSync(new_password, 10);

      // Update password
      db.run(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, req.user.id],
        function(updateErr) {
          if (updateErr) {
            return res.status(500).json({ error: 'Failed to update password' });
          }
          res.json({ message: 'Password changed successfully' });
        }
      );
    });
  });
});

// Update profile image
router.post('/settings/update-profile-image', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { profile_image } = req.body;

  if (!profile_image) {
    return res.status(400).json({ error: 'Profile image data required' });
  }

  // Validate base64 image format
  if (!profile_image.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Invalid image format. Please upload a valid image file.' });
  }

  // Get student record by user_id
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Update profile image
    db.run(
      'UPDATE students SET photo_url = ? WHERE id = ?',
      [profile_image, student.id],
      function(updateErr) {
        if (updateErr) {
          return res.status(500).json({ error: 'Failed to update profile image' });
        }
        res.json({ 
          message: 'Profile image updated successfully',
          profile_image: profile_image
        });
      }
    );
  });
});

// Get current profile image
router.get('/settings/profile-image', authenticateToken, authorizeRoles('student'), (req, res) => {
  // Get student record by user_id
  db.get('SELECT photo_url FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ 
      profile_image: student.photo_url || null
    });
  });
});

// Get subjects for evaluation (only subjects available for student's class)
router.get('/evaluation/all-subjects', authenticateToken, authorizeRoles('student'), (req, res) => {
  // Get student's class first
  db.get('SELECT class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (!student.class_id) {
      return res.json([]);
    }

    // Get only subjects that are in the curriculum for this student's class
    db.all(
      `SELECT s.id as subject_id, s.name as subject_name, s.code as subject_code
       FROM subjects s
       JOIN class_curriculum cc ON s.id = cc.subject_id
       WHERE cc.class_id = ?
       ORDER BY s.code`,
      [student.class_id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

// Get teacher for a specific subject (for evaluation) - ALIGNED WITH SUBJECT REGISTRATION LOGIC
router.get('/evaluation/subject-teacher/:subjectId', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { subjectId } = req.params;
  
  // Get student's class first
  db.get('SELECT class_id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      console.error('Error finding student:', err);
      return res.status(404).json({ error: 'Student not found' });
    }

    if (!student.class_id) {
      return res.json({ teacher_name: 'No teacher assigned', teacher_id: null });
    }

    // Use EXACT same query logic as subject registration system
    db.get(
      `SELECT s.id as subject_id, s.name as subject_name, s.code as subject_code,
              (SELECT CASE WHEN tt.teacher_id IS NOT NULL THEN 1 ELSE 0 END
               FROM timetable tt
               WHERE tt.class_id = ? AND tt.subject_id = s.id
               LIMIT 1) as has_teacher,
              (SELECT t.first_name || ' ' || t.last_name
               FROM timetable tt
               JOIN teachers t ON tt.teacher_id = t.id
               WHERE tt.class_id = ? AND tt.subject_id = s.id
               LIMIT 1) as teacher_name,
              (SELECT tt.teacher_id
               FROM timetable tt
               WHERE tt.class_id = ? AND tt.subject_id = s.id AND tt.teacher_id IS NOT NULL
               LIMIT 1) as teacher_id
       FROM subjects s
       WHERE s.id = ?`,
      [student.class_id, student.class_id, student.class_id, subjectId],
      (err, result) => {
        if (err) {
          console.error('Error fetching teacher for subject:', err);
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (!result || !result.has_teacher) {
          return res.json({ teacher_name: 'No teacher assigned', teacher_id: null });
        }
        
        res.json({
          teacher_id: result.teacher_id,
          teacher_name: result.teacher_name || 'No teacher assigned'
        });
      }
    );
  });
});

router.post('/evaluation/submit', authenticateToken, authorizeRoles('student'), (req, res) => {
  const { subject_id, teacher_id, responses } = req.body;

  if (!subject_id || !teacher_id || !responses) {
    return res.status(400).json({ error: 'Subject, teacher, and responses required' });
  }

  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.run(
      `INSERT INTO subject_evaluations (student_id, subject_id, teacher_id, responses, academic_year)
       VALUES (?, ?, ?, ?, ?)`,
      [student.id, subject_id, teacher_id, JSON.stringify(responses), new Date().getFullYear()],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({
          message: 'Evaluation submitted successfully',
          evaluationId: this.lastID
        });
      }
    );
  });
});

// Get student's evaluations
router.get('/evaluation/history', authenticateToken, authorizeRoles('student'), (req, res) => {
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err || !student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    db.all(
      `SELECT se.*, s.name as subject_name, s.code as subject_code,
              t.first_name || ' ' || t.last_name as teacher_name
       FROM subject_evaluations se
       JOIN subjects s ON se.subject_id = s.id
       JOIN teachers t ON se.teacher_id = t.id
       WHERE se.student_id = ?
       ORDER BY se.created_at DESC`,
      [student.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
      }
    );
  });
});

module.exports = router;
