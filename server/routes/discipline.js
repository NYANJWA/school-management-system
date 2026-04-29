const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/discipline');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'discipline-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, DOCX, JPG, JPEG, PNG files are allowed'));
    }
  }
});

// Issue suspension or expulsion (Admin only)
router.post('/issue', authenticateToken, authorizeRoles('admin'), upload.single('document'), (req, res) => {
  const { student_id, action_type, reason, start_date, end_date } = req.body;
  const supporting_document = req.file ? req.file.filename : null;
  const issued_by = req.user.id;

  if (!student_id || !action_type || !reason || !start_date) {
    return res.status(400).json({ error: 'Student ID, action type, reason, and start date are required' });
  }

  if (!['suspension', 'expulsion'].includes(action_type)) {
    return res.status(400).json({ error: 'Action type must be suspension or expulsion' });
  }

  // Check if student exists
  db.get('SELECT id, first_name, last_name FROM students WHERE id = ?', [student_id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Insert discipline action
    db.run(
      `INSERT INTO student_discipline_actions 
       (student_id, action_type, reason, start_date, end_date, supporting_document, issued_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [student_id, action_type, reason, start_date, end_date || null, supporting_document, issued_by],
      function(insertErr) {
        if (insertErr) {
          return res.status(500).json({ error: 'Failed to issue discipline action' });
        }

        res.status(201).json({
          message: `${action_type.charAt(0).toUpperCase() + action_type.slice(1)} issued successfully for ${student.first_name} ${student.last_name}`,
          actionId: this.lastID
        });
      }
    );
  });
});

// Get all discipline actions (Admin only)
router.get('/actions', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { student_id, action_type, status } = req.query;

  let query = `
    SELECT da.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           c.name as class_name,
           su.username as admission_number,
           u.username as issued_by_username,
           (SELECT COUNT(*) FROM student_discipline_appeals WHERE discipline_action_id = da.id) as appeal_count
    FROM student_discipline_actions da
    JOIN students s ON da.student_id = s.id
    LEFT JOIN classes c ON s.class_id = c.id
    LEFT JOIN users su ON s.user_id = su.id
    JOIN users u ON da.issued_by = u.id
    WHERE 1=1
  `;

  const params = [];

  if (student_id) {
    query += ' AND da.student_id = ?';
    params.push(student_id);
  }

  if (action_type) {
    query += ' AND da.action_type = ?';
    params.push(action_type);
  }

  if (status) {
    query += ' AND da.status = ?';
    params.push(status);
  }

  query += ' ORDER BY da.issued_date DESC';

  db.all(query, params, (err, actions) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(actions);
  });
});

// Get student's active discipline status (For student portal)
router.get('/my-status', authenticateToken, (req, res) => {
  db.get(
    'SELECT id FROM students WHERE user_id = ?',
    [req.user.id],
    (err, student) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!student) {
        return res.json({ hasDiscipline: false, actions: [] });
      }

      db.all(
        `SELECT da.*, 
                u.username as issued_by_username,
                (SELECT COUNT(*) FROM student_discipline_appeals 
                 WHERE discipline_action_id = da.id AND student_id = ?) as my_appeals_count
         FROM student_discipline_actions da
         JOIN users u ON da.issued_by = u.id
         WHERE da.student_id = ?
         ORDER BY da.issued_date DESC`,
        [student.id, student.id],
        (actionErr, actions) => {
          if (actionErr) {
            return res.status(500).json({ error: 'Database error' });
          }

          res.json({
            hasDiscipline: actions.length > 0,
            actions: actions
          });
        }
      );
    }
  );
});

// Get student discipline status by student ID (For portal access control)
router.get('/student/:studentId/status', authenticateToken, (req, res) => {
  const { studentId } = req.params;

  db.all(
    `SELECT da.*, 
            u.username as issued_by_username
     FROM student_discipline_actions da
     JOIN users u ON da.issued_by = u.id
     WHERE da.student_id = ?
     ORDER BY da.issued_date DESC`,
    [studentId],
    (err, actions) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        hasDiscipline: actions.length > 0,
        actions: actions
      });
    }
  );
});

// Revoke discipline action (Admin only) - Completely removes the record
router.post('/revoke/:actionId', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { actionId } = req.params;

  // First, get the action details to delete the supporting document
  db.get(
    'SELECT supporting_document FROM student_discipline_actions WHERE id = ?',
    [actionId],
    (err, action) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!action) {
        return res.status(404).json({ error: 'Discipline action not found' });
      }

      // Delete supporting document if exists
      if (action.supporting_document) {
        const filepath = path.join(__dirname, '../../uploads/discipline', action.supporting_document);
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      }

      // Delete all appeals related to this action
      db.run(
        'DELETE FROM student_discipline_appeals WHERE discipline_action_id = ?',
        [actionId],
        (deleteAppealsErr) => {
          if (deleteAppealsErr) {
            console.error('Error deleting appeals:', deleteAppealsErr);
          }

          // Delete the discipline action
          db.run(
            'DELETE FROM student_discipline_actions WHERE id = ?',
            [actionId],
            function(deleteErr) {
              if (deleteErr) {
                return res.status(500).json({ error: 'Database error' });
              }
              if (this.changes === 0) {
                return res.status(404).json({ error: 'Discipline action not found' });
              }

              res.json({ 
                message: 'Discipline action revoked successfully. Student record is now clean.',
                deleted: true
              });
            }
          );
        }
      );
    }
  );
});

// Submit appeal (Student only)
router.post('/appeal', authenticateToken, (req, res) => {
  const { discipline_action_id, appeal_message } = req.body;

  if (!discipline_action_id || !appeal_message) {
    return res.status(400).json({ error: 'Discipline action ID and appeal message are required' });
  }

  // Get student ID
  db.get('SELECT id FROM students WHERE user_id = ?', [req.user.id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    // Check if discipline action exists and belongs to this student
    db.get(
      'SELECT id FROM student_discipline_actions WHERE id = ? AND student_id = ? AND status = "active"',
      [discipline_action_id, student.id],
      (actionErr, action) => {
        if (actionErr) {
          return res.status(500).json({ error: 'Database error' });
        }
        if (!action) {
          return res.status(404).json({ error: 'Discipline action not found or not active' });
        }

        // Check if already appealed
        db.get(
          'SELECT id FROM student_discipline_appeals WHERE discipline_action_id = ? AND student_id = ? AND status = "pending"',
          [discipline_action_id, student.id],
          (appealErr, existingAppeal) => {
            if (appealErr) {
              return res.status(500).json({ error: 'Database error' });
            }
            if (existingAppeal) {
              return res.status(400).json({ error: 'You have already submitted an appeal for this action' });
            }

            // Insert appeal
            db.run(
              `INSERT INTO student_discipline_appeals 
               (discipline_action_id, student_id, appeal_message, status)
               VALUES (?, ?, ?, 'pending')`,
              [discipline_action_id, student.id, appeal_message],
              function(insertErr) {
                if (insertErr) {
                  return res.status(500).json({ error: 'Failed to submit appeal' });
                }

                res.status(201).json({
                  message: 'Appeal submitted successfully. Admin will review your appeal.',
                  appealId: this.lastID
                });
              }
            );
          }
        );
      }
    );
  });
});

// Get all appeals (Admin only)
router.get('/appeals', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { status } = req.query;

  let query = `
    SELECT ap.*,
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           da.action_type,
           da.reason as discipline_reason,
           da.start_date,
           da.end_date
    FROM student_discipline_appeals ap
    JOIN students s ON ap.student_id = s.id
    JOIN student_discipline_actions da ON ap.discipline_action_id = da.id
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += ' AND ap.status = ?';
    params.push(status);
  }

  query += ' ORDER BY ap.appeal_date DESC';

  db.all(query, params, (err, appeals) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(appeals);
  });
});

// Review appeal (Admin only)
router.post('/appeals/:appealId/review', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { appealId } = req.params;
  const { decision, review_notes } = req.body;
  const reviewed_by = req.user.id;

  if (!decision || !['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ error: 'Decision must be approved or rejected' });
  }

  // Get appeal details
  db.get(
    'SELECT discipline_action_id FROM student_discipline_appeals WHERE id = ?',
    [appealId],
    (err, appeal) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!appeal) {
        return res.status(404).json({ error: 'Appeal not found' });
      }

      // If approved, delete the discipline action and all appeals (clean record)
      if (decision === 'approved') {
        // Get the action to delete supporting document
        db.get(
          'SELECT supporting_document FROM student_discipline_actions WHERE id = ?',
          [appeal.discipline_action_id],
          (actionErr, action) => {
            if (actionErr) {
              return res.status(500).json({ error: 'Database error' });
            }

            // Delete supporting document if exists
            if (action && action.supporting_document) {
              const filepath = path.join(__dirname, '../../uploads/discipline', action.supporting_document);
              if (fs.existsSync(filepath)) {
                fs.unlinkSync(filepath);
              }
            }

            // Delete all appeals for this action
            db.run(
              'DELETE FROM student_discipline_appeals WHERE discipline_action_id = ?',
              [appeal.discipline_action_id],
              (deleteAppealsErr) => {
                if (deleteAppealsErr) {
                  console.error('Error deleting appeals:', deleteAppealsErr);
                }

                // Delete the discipline action
                db.run(
                  'DELETE FROM student_discipline_actions WHERE id = ?',
                  [appeal.discipline_action_id],
                  (deleteActionErr) => {
                    if (deleteActionErr) {
                      return res.status(500).json({ error: 'Failed to revoke discipline action' });
                    }

                    res.json({
                      message: 'Appeal approved. Discipline action has been revoked and student record is now clean.',
                      decision: decision,
                      deleted: true
                    });
                  }
                );
              }
            );
          }
        );
      } else {
        // If rejected, just update the appeal status
        db.run(
          `UPDATE student_discipline_appeals 
           SET status = ?, reviewed_by = ?, review_date = CURRENT_TIMESTAMP, review_notes = ?
           WHERE id = ?`,
          [decision, reviewed_by, review_notes, appealId],
          function(updateErr) {
            if (updateErr) {
              return res.status(500).json({ error: 'Failed to update appeal' });
            }

            res.json({
              message: 'Appeal rejected.',
              decision: decision
            });
          }
        );
      }
    }
  );
});

// Download supporting document
router.get('/document/:filename', authenticateToken, (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '../../uploads/discipline', filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Document not found' });
  }

  res.download(filepath);
});

module.exports = router;
