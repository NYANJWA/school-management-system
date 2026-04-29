const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get fee templates (admin only)
router.get('/templates', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.all(
    'SELECT * FROM fee_templates ORDER BY grade_level, term',
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get fee structure for a specific grade level and term
router.get('/structure', authenticateToken, (req, res) => {
  const { grade_level, term } = req.query;

  if (!grade_level || !term) {
    return res.status(400).json({ error: 'Grade level and term required' });
  }

  db.get(
    'SELECT * FROM fee_templates WHERE grade_level = ? AND term = ?',
    [grade_level, term],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Fee structure not found for this grade level and term' });
      }
      res.json(row);
    }
  );
});

// Get student's fee structure (for their grade level only)
router.get('/my-structure', authenticateToken, (req, res) => {
  // Get student info from user
  db.get(
    `SELECT s.*, c.grade_level, c.name as class_name, c.section,
            u.username as admission_number
     FROM students s
     JOIN classes c ON s.class_id = c.id
     JOIN users u ON s.user_id = u.id
     WHERE s.user_id = ?`,
    [req.user.id],
    (err, student) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!student) {
        return res.status(404).json({ error: 'Student profile not found' });
      }

      // Get fee templates for this grade level
      db.all(
        'SELECT * FROM fee_templates WHERE grade_level = ? ORDER BY term',
        [student.grade_level],
        (err, templates) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.json({
            student_name: `${student.first_name} ${student.last_name}`,
            admission_number: student.admission_number,
            roll_number: student.roll_number,
            class_name: student.class_name,
            section: student.section,
            grade_level: student.grade_level,
            gender: student.gender,
            parent_name: student.parent_name,
            parent_phone: student.parent_phone,
            fee_structures: templates
          });
        }
      );
    }
  );
});

// Get detailed breakdown for a specific fee
router.get('/breakdown/:fee_id', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM fee_structure_breakdown WHERE fee_id = ? ORDER BY component',
    [req.params.fee_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Auto-generate fees for a student based on their grade level
router.post('/generate-for-student', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { student_id, academic_year, terms } = req.body;

  if (!student_id || !academic_year) {
    return res.status(400).json({ error: 'Student ID and academic year required' });
  }

  // Get student's grade level
  db.get(
    `SELECT s.*, c.grade_level 
     FROM students s
     JOIN classes c ON s.class_id = c.id
     WHERE s.id = ?`,
    [student_id],
    (err, student) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      // Get fee templates for this grade level
      const termFilter = terms && terms.length > 0 ? terms : ['Term 1', 'Term 2', 'Term 3'];
      const placeholders = termFilter.map(() => '?').join(',');
      
      db.all(
        `SELECT * FROM fee_templates 
         WHERE grade_level = ? AND term IN (${placeholders})`,
        [student.grade_level, ...termFilter],
        (err, templates) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          if (templates.length === 0) {
            return res.status(404).json({ 
              error: `No fee templates found for grade level ${student.grade_level}` 
            });
          }

          let feesCreated = 0;
          let errors = [];

          templates.forEach((template, index) => {
            // Create main fee record
            db.run(
              `INSERT INTO fees (student_id, fee_type, amount, due_date, status, academic_year)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                student_id,
                template.term,
                template.total_amount,
                null, // Admin can set due date later
                'pending',
                academic_year
              ],
              function(feeErr) {
                if (feeErr) {
                  errors.push(`${template.term}: ${feeErr.message}`);
                  return;
                }

                const feeId = this.lastID;
                feesCreated++;

                // Create breakdown records
                const breakdowns = [
                  { component: 'Tuition Fee', amount: template.tuition_fee },
                  { component: 'Exam Fee', amount: template.exam_fee },
                  { component: 'Transport Fee', amount: template.transport_fee },
                  { component: 'Co-Curricular Fee', amount: template.co_curricular_fee },
                  { component: 'Activity Fee', amount: template.activity_fee }
                ];

                const breakdownStmt = db.prepare(
                  'INSERT INTO fee_structure_breakdown (fee_id, component, amount) VALUES (?, ?, ?)'
                );

                breakdowns.forEach(breakdown => {
                  breakdownStmt.run(feeId, breakdown.component, breakdown.amount);
                });

                breakdownStmt.finalize();

                // Check if all fees are created
                if (index === templates.length - 1) {
                  setTimeout(() => {
                    if (errors.length > 0) {
                      res.status(207).json({
                        message: `Fees generated with some errors`,
                        feesCreated,
                        errors
                      });
                    } else {
                      res.status(201).json({
                        message: `Successfully generated ${feesCreated} fee record(s) for ${student.first_name} ${student.last_name}`,
                        feesCreated,
                        grade_level: student.grade_level,
                        terms: templates.map(t => t.term)
                      });
                    }
                  }, 100);
                }
              }
            );
          });
        }
      );
    }
  );
});

// Bulk generate fees for all students in a class
router.post('/generate-for-class', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { class_id, academic_year, terms } = req.body;

  if (!class_id || !academic_year) {
    return res.status(400).json({ error: 'Class ID and academic year required' });
  }

  // Get all active students in the class
  db.all(
    'SELECT id FROM students WHERE class_id = ? AND status = "active"',
    [class_id],
    (err, students) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (students.length === 0) {
        return res.status(404).json({ error: 'No active students found in this class' });
      }

      let processed = 0;
      let successful = 0;
      let failed = 0;

      students.forEach(student => {
        // Use internal function to generate fees
        generateFeesForStudent(student.id, academic_year, terms, (err) => {
          processed++;
          if (err) {
            failed++;
          } else {
            successful++;
          }

          if (processed === students.length) {
            res.json({
              message: `Bulk fee generation completed`,
              total_students: students.length,
              successful,
              failed
            });
          }
        });
      });
    }
  );
});

// Helper function to generate fees for a student
function generateFeesForStudent(student_id, academic_year, terms, callback) {
  db.get(
    `SELECT s.*, c.grade_level 
     FROM students s
     JOIN classes c ON s.class_id = c.id
     WHERE s.id = ?`,
    [student_id],
    (err, student) => {
      if (err || !student) {
        return callback(err || new Error('Student not found'));
      }

      const termFilter = terms && terms.length > 0 ? terms : ['Term 1', 'Term 2', 'Term 3'];
      const placeholders = termFilter.map(() => '?').join(',');
      
      db.all(
        `SELECT * FROM fee_templates 
         WHERE grade_level = ? AND term IN (${placeholders})`,
        [student.grade_level, ...termFilter],
        (err, templates) => {
          if (err || templates.length === 0) {
            return callback(err || new Error('No templates found'));
          }

          let completed = 0;
          templates.forEach(template => {
            db.run(
              `INSERT INTO fees (student_id, fee_type, amount, due_date, status, academic_year)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [student_id, template.term, template.total_amount, null, 'pending', academic_year],
              function(feeErr) {
                if (!feeErr) {
                  const feeId = this.lastID;
                  const breakdowns = [
                    { component: 'Tuition Fee', amount: template.tuition_fee },
                    { component: 'Exam Fee', amount: template.exam_fee },
                    { component: 'Transport Fee', amount: template.transport_fee },
                    { component: 'Co-Curricular Fee', amount: template.co_curricular_fee },
                    { component: 'Activity Fee', amount: template.activity_fee }
                  ];

                  const stmt = db.prepare(
                    'INSERT INTO fee_structure_breakdown (fee_id, component, amount) VALUES (?, ?, ?)'
                  );
                  breakdowns.forEach(b => stmt.run(feeId, b.component, b.amount));
                  stmt.finalize();
                }

                completed++;
                if (completed === templates.length) {
                  callback(feeErr);
                }
              }
            );
          });
        }
      );
    }
  );
}

module.exports = router;
