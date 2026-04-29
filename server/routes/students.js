const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all students (exclude deleted ones)
router.get('/', authenticateToken, (req, res) => {
  const { class_id, status, search } = req.query;
  let query = `
    SELECT s.*, c.name as class_name, c.section, c.grade_level,
           u.username as admission_number
    FROM students s 
    LEFT JOIN classes c ON s.class_id = c.id 
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.status != 'deleted'
  `;
  const params = [];

  if (class_id) {
    query += ' AND s.class_id = ?';
    params.push(class_id);
  }

  if (status) {
    query += ' AND s.status = ?';
    params.push(status);
  }

  if (search) {
    query += ' AND (s.first_name LIKE ? OR s.last_name LIKE ? OR s.roll_number LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY s.first_name, s.last_name';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get student by ID
router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    `SELECT s.*, c.name as class_name, c.section, c.grade_level,
            u.username as admission_number
     FROM students s 
     LEFT JOIN classes c ON s.class_id = c.id 
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Student not found' });
      }
      res.json(row);
    }
  );
});

// Create student
router.post('/', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const {
    first_name, last_name, date_of_birth, gender, address, phone,
    parent_name, parent_phone, parent_email, admission_date, admission_term_id,
    class_id, roll_number, blood_group, status,
    admission_number, password
  } = req.body;

  if (!first_name || !last_name) {
    return res.status(400).json({ error: 'First name and last name required' });
  }

  if (!admission_number || !password) {
    return res.status(400).json({ error: 'Admission number and password required for student portal access' });
  }

  if (!admission_term_id) {
    return res.status(400).json({ error: 'Admission term is required' });
  }

  // Check if admission number already exists
  db.get('SELECT id FROM users WHERE username = ?', [admission_number], (err, existingUser) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (existingUser) {
      return res.status(400).json({ error: 'Admission number already exists. Please use a unique admission number.' });
    }

    // Hash the password
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create user account for student
    db.run(
      'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
      [admission_number, hashedPassword, 'student', parent_email],
      function(userErr) {
        if (userErr) {
          return res.status(500).json({ error: 'Failed to create student account' });
        }

        const userId = this.lastID;

        // Create student record
        db.run(
          `INSERT INTO students (
            user_id, first_name, last_name, date_of_birth, gender, address, phone,
            parent_name, parent_phone, parent_email, admission_date, admission_term_id,
            class_id, roll_number, blood_group, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId, first_name, last_name, date_of_birth, gender, address, phone,
            parent_name, parent_phone, parent_email, admission_date, admission_term_id,
            class_id, roll_number, blood_group, status || 'active'
          ],
          function(studentErr) {
            if (studentErr) {
              // Rollback: delete the user if student creation fails
              db.run('DELETE FROM users WHERE id = ?', [userId]);
              return res.status(500).json({ error: 'Failed to create student record' });
            }

            const studentId = this.lastID;

            // Auto-generate fees for the student based on their admission term
            // Only generate fees for admission term and subsequent terms
            db.get(
              'SELECT grade_level FROM classes WHERE id = ?',
              [class_id],
              (classErr, classInfo) => {
                if (classErr || !classInfo) {
                  console.error('Error fetching class info for fee generation:', classErr);
                  return res.status(201).json({
                    message: 'Student created successfully with portal access. Warning: Could not auto-generate fees.',
                    studentId: studentId,
                    userId: userId,
                    credentials: {
                      admission_number: admission_number,
                      password: password
                    }
                  });
                }

                // Get admission term details
                db.get(
                  'SELECT * FROM academic_terms WHERE id = ?',
                  [admission_term_id],
                  (termErr, admissionTerm) => {
                    if (termErr || !admissionTerm) {
                      console.error('Error fetching admission term:', termErr);
                      return res.status(201).json({
                        message: 'Student created successfully with portal access. Warning: Could not fetch admission term.',
                        studentId: studentId,
                        userId: userId,
                        credentials: {
                          admission_number: admission_number,
                          password: password
                        }
                      });
                    }

                    // Get all terms from admission term onwards (same academic year or later)
                    db.all(
                      `SELECT * FROM academic_terms 
                       WHERE academic_year >= ? 
                       ORDER BY academic_year, start_date`,
                      [admissionTerm.academic_year],
                      (termsErr, terms) => {
                        if (termsErr || !terms || terms.length === 0) {
                          console.error('Error fetching terms:', termsErr);
                          return res.status(201).json({
                            message: 'Student created successfully with portal access. Warning: No terms found.',
                            studentId: studentId,
                            userId: userId,
                            credentials: {
                              admission_number: admission_number,
                              password: password
                            }
                          });
                        }

                        // Filter terms to only include admission term and later
                        const relevantTerms = terms.filter(term => {
                          if (term.academic_year > admissionTerm.academic_year) return true;
                          if (term.academic_year === admissionTerm.academic_year) {
                            return new Date(term.start_date) >= new Date(admissionTerm.start_date);
                          }
                          return false;
                        });

                        if (relevantTerms.length === 0) {
                          return res.status(201).json({
                            message: 'Student created successfully with portal access. No future terms found for fee generation.',
                            studentId: studentId,
                            userId: userId,
                            credentials: {
                              admission_number: admission_number,
                              password: password
                            }
                          });
                        }

                        // Get fee templates for this grade level
                        db.all(
                          'SELECT * FROM fee_templates WHERE grade_level = ?',
                          [classInfo.grade_level],
                          (templateErr, templates) => {
                            if (templateErr || !templates || templates.length === 0) {
                              console.error('Error fetching fee templates:', templateErr);
                              return res.status(201).json({
                                message: 'Student created successfully with portal access. Warning: No fee templates found for this grade level.',
                                studentId: studentId,
                                userId: userId,
                                credentials: {
                                  admission_number: admission_number,
                                  password: password
                                }
                              });
                            }

                            // Create fee records for each relevant term
                            let feesCreated = 0;
                            let processedTerms = 0;

                            relevantTerms.forEach((term, termIndex) => {
                              // Find matching template for this term
                              const template = templates.find(t => t.term === term.name);
                              
                              if (!template) {
                                processedTerms++;
                                if (processedTerms === relevantTerms.length) {
                                  res.status(201).json({
                                    message: `Student created successfully with portal access. ${feesCreated} fee record(s) auto-generated starting from ${admissionTerm.name}.`,
                                    studentId: studentId,
                                    userId: userId,
                                    feesGenerated: feesCreated,
                                    credentials: {
                                      admission_number: admission_number,
                                      password: password
                                    }
                                  });
                                }
                                return;
                              }

                              db.run(
                                `INSERT INTO fees (student_id, fee_type, amount, due_date, status, academic_year)
                                 VALUES (?, ?, ?, ?, ?, ?)`,
                                [studentId, term.name, template.total_amount, term.end_date, 'pending', term.academic_year],
                                function(feeErr) {
                                  if (feeErr) {
                                    console.error(`Error creating fee for ${term.name}:`, feeErr);
                                    processedTerms++;
                                    if (processedTerms === relevantTerms.length) {
                                      res.status(201).json({
                                        message: `Student created successfully with portal access. ${feesCreated} fee record(s) auto-generated starting from ${admissionTerm.name}.`,
                                        studentId: studentId,
                                        userId: userId,
                                        feesGenerated: feesCreated,
                                        credentials: {
                                          admission_number: admission_number,
                                          password: password
                                        }
                                      });
                                    }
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
                                    breakdownStmt.run(feeId, breakdown.component, breakdown.amount, (err) => {
                                      if (err) console.error('Error creating breakdown:', err);
                                    });
                                  });

                                  breakdownStmt.finalize();

                                  processedTerms++;
                                  // Return response after last term is processed
                                  if (processedTerms === relevantTerms.length) {
                                    setTimeout(() => {
                                      res.status(201).json({
                                        message: `Student created successfully with portal access. ${feesCreated} fee record(s) auto-generated starting from ${admissionTerm.name}.`,
                                        studentId: studentId,
                                        userId: userId,
                                        feesGenerated: feesCreated,
                                        credentials: {
                                          admission_number: admission_number,
                                          password: password
                                        }
                                      });
                                    }, 100);
                                  }
                                }
                              );
                            });
                          }
                        );
                      }
                    );
                  }
                );
              }
            );
          }
        );
      }
    );
  });
});

// Update student
router.put('/:id', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const {
    first_name, last_name, date_of_birth, gender, address, phone,
    parent_name, parent_phone, parent_email, admission_date,
    class_id, roll_number, blood_group, status
  } = req.body;

  db.run(
    `UPDATE students SET 
      first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
      address = ?, phone = ?, parent_name = ?, parent_phone = ?,
      parent_email = ?, admission_date = ?, class_id = ?,
      roll_number = ?, blood_group = ?, status = ?
    WHERE id = ?`,
    [
      first_name, last_name, date_of_birth, gender, address, phone,
      parent_name, parent_phone, parent_email, admission_date,
      class_id, roll_number, blood_group, status,
      req.params.id
    ],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Student not found' });
      }
      res.json({ message: 'Student updated successfully' });
    }
  );
});

// Hard delete student (completely remove from database)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  // First get the user_id associated with this student
  db.get('SELECT user_id, first_name, last_name FROM students WHERE id = ?', [req.params.id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const studentId = req.params.id;
    const userId = student.user_id;
    let errors = [];

    console.log(`Starting hard delete for student ID ${studentId}, user ID ${userId}`);

    // Delete all related records first, then student, then user
    const deletions = [
      { table: 'attendance', column: 'student_id', name: 'attendance records' },
      { table: 'grades', column: 'student_id', name: 'grades' },
      { table: 'fee_payments', sql: 'DELETE FROM fee_payments WHERE fee_id IN (SELECT id FROM fees WHERE student_id = ?)', name: 'fee payments' },
      { table: 'fee_structure_breakdown', sql: 'DELETE FROM fee_structure_breakdown WHERE fee_id IN (SELECT id FROM fees WHERE student_id = ?)', name: 'fee breakdowns' },
      { table: 'fees', column: 'student_id', name: 'fees' },
      { table: 'student_subject_registrations', column: 'student_id', name: 'subject registrations' },
      { table: 'subject_evaluations', column: 'student_id', name: 'subject evaluations' },
      { table: 'leave_requests', column: 'student_id', name: 'leave requests' },
      { table: 'withdrawal_requests', column: 'student_id', name: 'withdrawal requests' },
      { table: 'assignment_submissions', column: 'student_id', name: 'assignment submissions' }
    ];

    let completed = 0;
    const totalDeletions = deletions.length;

    // Execute all deletions
    deletions.forEach(deletion => {
      const sql = deletion.sql || `DELETE FROM ${deletion.table} WHERE ${deletion.column} = ?`;
      
      db.run(sql, [studentId], function(delErr) {
        if (delErr && !delErr.message.includes('no such table')) {
          console.error(`Error deleting ${deletion.name}:`, delErr);
          errors.push(deletion.name);
        } else if (this.changes > 0) {
          console.log(`✓ Deleted ${this.changes} ${deletion.name}`);
        }

        completed++;

        if (completed === totalDeletions) {
          // Now delete the student record
          db.run('DELETE FROM students WHERE id = ?', [studentId], function(studentErr) {
            if (studentErr) {
              console.error('Error deleting student record:', studentErr);
              return res.status(500).json({ error: 'Failed to delete student record' });
            }

            console.log('✓ Deleted student record');

            // Finally, delete the user account (this frees up the admission number)
            if (userId) {
              db.run('DELETE FROM users WHERE id = ?', [userId], function(userErr) {
                if (userErr) {
                  console.error('Error deleting user account:', userErr);
                  errors.push('user account');
                } else {
                  console.log('✓ Deleted user account (admission number freed)');
                }

                sendResponse();
              });
            } else {
              sendResponse();
            }
          });
        }
      });
    });

    function sendResponse() {
      if (errors.length > 0) {
        res.json({ 
          message: `Student ${student.first_name} ${student.last_name} deleted, but some related data cleanup had issues.`,
          warnings: `Failed to clean up: ${errors.join(', ')}`,
          admissionNumberFreed: !errors.includes('user account')
        });
      } else {
        res.json({ 
          message: `Student ${student.first_name} ${student.last_name} has been completely removed from the system. The admission number is now available for reuse.`,
          deletedRecords: {
            student: true,
            userAccount: !!userId,
            relatedData: totalDeletions
          }
        });
      }
    }
  });
});

// Get student portal credentials (admin only)
router.get('/:id/credentials', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.get(
    `SELECT s.id, s.first_name, s.last_name, s.roll_number, u.username as admission_number, u.id as user_id
     FROM students s
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.id = ?`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Student not found' });
      }
      res.json({
        studentId: row.id,
        studentName: `${row.first_name} ${row.last_name}`,
        rollNumber: row.roll_number,
        admissionNumber: row.admission_number,
        hasPortalAccess: !!row.user_id
      });
    }
  );
});

// Reset student password (admin only)
router.post('/:id/reset-password', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { new_password } = req.body;

  if (!new_password) {
    return res.status(400).json({ error: 'New password required' });
  }

  // Get student's user_id
  db.get('SELECT user_id, first_name, last_name FROM students WHERE id = ?', [req.params.id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (!student.user_id) {
      return res.status(400).json({ error: 'Student does not have portal access' });
    }

    // Hash new password
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync(new_password, 10);

    // Update password
    db.run(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, student.user_id],
      function(updateErr) {
        if (updateErr) {
          return res.status(500).json({ error: 'Failed to update password' });
        }

        res.json({
          message: 'Password reset successfully',
          studentName: `${student.first_name} ${student.last_name}`,
          newPassword: new_password // Return for admin to share with student
        });
      }
    );
  });
});

// Create portal access for existing student (admin only)
router.post('/:id/create-portal', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { admission_number, password } = req.body;

  if (!admission_number || !password) {
    return res.status(400).json({ error: 'Admission number and password required' });
  }

  // Get student details
  db.get('SELECT * FROM students WHERE id = ?', [req.params.id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (student.user_id) {
      return res.status(400).json({ error: 'Student already has portal access' });
    }

    // Check if admission number already exists
    db.get('SELECT id FROM users WHERE username = ?', [admission_number], (checkErr, existingUser) => {
      if (checkErr) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (existingUser) {
        return res.status(400).json({ error: 'Admission number already exists' });
      }

      // Hash password
      const bcrypt = require('bcryptjs');
      const hashedPassword = bcrypt.hashSync(password, 10);

      // Create user account
      db.run(
        'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
        [admission_number, hashedPassword, 'student', student.parent_email],
        function(userErr) {
          if (userErr) {
            return res.status(500).json({ error: 'Failed to create portal access' });
          }

          const userId = this.lastID;

          // Update student with user_id
          db.run(
            'UPDATE students SET user_id = ? WHERE id = ?',
            [userId, req.params.id],
            function(updateErr) {
              if (updateErr) {
                // Rollback: delete user
                db.run('DELETE FROM users WHERE id = ?', [userId]);
                return res.status(500).json({ error: 'Failed to link portal access' });
              }

              res.status(201).json({
                message: 'Portal access created successfully',
                credentials: {
                  admission_number: admission_number,
                  password: password
                }
              });
            }
          );
        }
      );
    });
  });
});

module.exports = router;
