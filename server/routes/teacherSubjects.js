const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all subjects assigned to a teacher
router.get('/my-subjects', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  // First get the teacher ID from user ID
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    const query = `
      SELECT DISTINCT
        t.class_id || '-' || t.subject_id as assignment_id,
        t.subject_id,
        t.class_id,
        s.name as subject_name,
        s.code as subject_code,
        c.name as class_name,
        c.section as class_section,
        c.grade_level,
        COUNT(DISTINCT t.id) as periods_per_week,
        (SELECT COUNT(DISTINCT ssr.student_id)
         FROM student_subject_registrations ssr
         JOIN academic_terms at ON ssr.academic_term_id = at.id
         WHERE ssr.subject_id = t.subject_id 
         AND ssr.class_id = t.class_id 
         AND ssr.status = 'active'
         AND at.is_current = 1) as enrolled_students
      FROM timetable t
      LEFT JOIN subjects s ON t.subject_id = s.id
      LEFT JOIN classes c ON t.class_id = c.id
      WHERE t.teacher_id = ?
      GROUP BY t.class_id, t.subject_id, s.name, s.code, 
               c.name, c.section, c.grade_level
      ORDER BY c.grade_level, c.name, s.name
    `;

    db.all(query, [teacher.id], (err, rows) => {
      if (err) {
        console.error('Error fetching teacher subjects:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      res.json(rows);
    });
  });
});

// Get all available subjects for a teacher to self-assign (all CBC subjects by default)
router.get('/available-subjects', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  // First get the teacher ID from user ID
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // First check if we have subjects and classes
    db.get('SELECT COUNT(*) as subject_count FROM subjects', [], (err, subjectResult) => {
      if (err) {
        console.error('Error counting subjects:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      db.get('SELECT COUNT(*) as class_count FROM classes', [], (err, classResult) => {
        if (err) {
          console.error('Error counting classes:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        console.log(`Found ${subjectResult.subject_count} subjects and ${classResult.class_count} classes`);

        if (subjectResult.subject_count === 0 || classResult.class_count === 0) {
          return res.json([]);
        }

        // Get ALL subjects from database with their classes, filtered by appropriate level
        const query = `
          SELECT 
            c.id || '-' || s.id as assignment_id,
            s.id as subject_id,
            c.id as class_id,
            s.name as subject_name,
            s.code as subject_code,
            c.name as class_name,
            c.section as class_section,
            c.grade_level,
            3 as periods_per_week,
            0 as has_teacher,
            0 as is_my_subject,
            NULL as assigned_teacher_name,
            (SELECT COUNT(DISTINCT ssr.student_id)
             FROM student_subject_registrations ssr
             JOIN academic_terms at ON ssr.academic_term_id = at.id
             WHERE ssr.subject_id = s.id 
             AND ssr.class_id = c.id 
             AND ssr.status = 'active'
             AND at.is_current = 1) as enrolled_students
          FROM subjects s, classes c
          WHERE s.grade_level = c.grade_level
          ORDER BY c.grade_level, c.name, s.name
        `;

        db.all(query, [], (err, rows) => {
          if (err) {
            console.error('Error fetching available subjects:', err);
            return res.status(500).json({ error: 'Database error' });
          }

          console.log(`Found ${rows.length} subject-class combinations`);

          // Now check for existing teacher assignments
          if (rows.length === 0) {
            return res.json([]);
          }

          // Get teacher assignments for all these combinations
          const assignmentQuery = `
            SELECT DISTINCT
              t.class_id || '-' || t.subject_id as assignment_id,
              t.teacher_id,
              teach.first_name || ' ' || teach.last_name as teacher_name
            FROM timetable t
            LEFT JOIN teachers teach ON t.teacher_id = teach.id
            WHERE t.teacher_id IS NOT NULL
          `;

          db.all(assignmentQuery, [], (err, assignments) => {
            if (err) {
              console.error('Error fetching assignments:', err);
              return res.status(500).json({ error: 'Database error' });
            }

            // Create a map of assignments
            const assignmentMap = {};
            assignments.forEach(assignment => {
              assignmentMap[assignment.assignment_id] = {
                teacher_id: assignment.teacher_id,
                teacher_name: assignment.teacher_name
              };
            });

            // Update rows with assignment information
            const updatedRows = rows.map(row => {
              const assignment = assignmentMap[row.assignment_id];
              if (assignment) {
                return {
                  ...row,
                  has_teacher: 1,
                  is_my_subject: assignment.teacher_id === teacher.id ? 1 : 0,
                  assigned_teacher_name: assignment.teacher_name
                };
              }
              return row;
            });

            console.log(`Returning ${updatedRows.length} subject-class combinations`);
            res.json(updatedRows);
          });
        });
      });
    });
  });
});

// Teacher self-assigns to a subject (creates/updates assignment)
router.post('/self-assign', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { assignmentId } = req.body; // Format: "classId-subjectId"

  if (!assignmentId) {
    return res.status(400).json({ error: 'Assignment ID required' });
  }

  // Parse the composite key
  const [classId, subjectId] = assignmentId.split('-');
  
  if (!classId || !subjectId) {
    return res.status(400).json({ error: 'Invalid assignment ID format' });
  }

  // First get the teacher ID from user ID
  db.get('SELECT id, first_name, last_name FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Check if this teacher is already assigned to this subject in this class
    db.get(
      `SELECT COUNT(*) as count 
       FROM timetable 
       WHERE class_id = ? AND subject_id = ? AND teacher_id = ?`,
      [classId, subjectId, teacher.id],
      (err, result) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (result.count > 0) {
          return res.status(400).json({ 
            error: 'You are already assigned to this subject in this class' 
          });
        }

        // Check if another teacher is already assigned
        db.get(
          `SELECT t.teacher_id, teach.first_name || ' ' || teach.last_name as teacher_name
           FROM timetable t
           LEFT JOIN teachers teach ON t.teacher_id = teach.id
           WHERE t.class_id = ? AND t.subject_id = ? AND t.teacher_id IS NOT NULL
           LIMIT 1`,
          [classId, subjectId],
          (err, existing) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            if (existing && existing.teacher_id !== teacher.id) {
              return res.status(400).json({ 
                error: `This subject is already assigned to ${existing.teacher_name}. Please contact admin to reassign.` 
              });
            }

            // Check if timetable exists for this class and subject
            db.get(
              'SELECT COUNT(*) as count FROM timetable WHERE class_id = ? AND subject_id = ?',
              [classId, subjectId],
              (err, timetableCheck) => {
                if (err) {
                  return res.status(500).json({ error: 'Database error' });
                }

                if (timetableCheck.count > 0) {
                  // Timetable exists, update it
                  db.run(
                    'UPDATE timetable SET teacher_id = ? WHERE class_id = ? AND subject_id = ?',
                    [teacher.id, classId, subjectId],
                    function(err) {
                      if (err) {
                        console.error('Error assigning teacher to timetable:', err);
                        return res.status(500).json({ error: 'Database error' });
                      }

                      res.json({ 
                        message: 'Successfully assigned to subject',
                        teacherName: `${teacher.first_name} ${teacher.last_name}`,
                        slotsUpdated: this.changes
                      });
                    }
                  );
                } else {
                  // No timetable yet, create placeholder entry
                  const stmt = db.prepare(
                    `INSERT INTO timetable (class_id, subject_id, teacher_id, day_of_week, period_number, start_time, end_time, academic_year)
                     VALUES (?, ?, ?, 'Monday', 1, '08:00', '09:00', ?)`
                  );
                  
                  const currentYear = new Date().getFullYear();
                  stmt.run([classId, subjectId, teacher.id, currentYear], function(err) {
                    if (err) {
                      console.error('Error creating timetable entry:', err);
                      return res.status(500).json({ error: 'Database error' });
                    }

                    res.json({ 
                      message: 'Successfully assigned to subject',
                      teacherName: `${teacher.first_name} ${teacher.last_name}`,
                      note: 'Assignment will be applied when admin generates the timetable.'
                    });
                  });
                  stmt.finalize();
                }
              }
            );
          }
        );
      }
    );
  });
});

// Teacher unassigns from a subject (updates all timetable slots)
router.post('/unassign', authenticateToken, authorizeRoles('teacher'), (req, res) => {
  const { assignmentId } = req.body; // Format: "classId-subjectId"

  if (!assignmentId) {
    return res.status(400).json({ error: 'Assignment ID required' });
  }

  // Parse the composite key
  const [classId, subjectId] = assignmentId.split('-');
  
  if (!classId || !subjectId) {
    return res.status(400).json({ error: 'Invalid assignment ID format' });
  }

  // First get the teacher ID from user ID
  db.get('SELECT id FROM teachers WHERE user_id = ?', [req.user.id], (err, teacher) => {
    if (err) {
      console.error('Error finding teacher:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher profile not found' });
    }

    // Verify this teacher is assigned to this subject
    db.get(
      'SELECT DISTINCT teacher_id FROM timetable WHERE class_id = ? AND subject_id = ? LIMIT 1',
      [classId, subjectId],
      (err, row) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (!row || row.teacher_id !== teacher.id) {
          return res.status(403).json({ error: 'You are not assigned to this subject' });
        }

        // Unassign teacher from ALL timetable slots for this class-subject combination
        db.run(
          'UPDATE timetable SET teacher_id = NULL WHERE class_id = ? AND subject_id = ? AND teacher_id = ?',
          [classId, subjectId, teacher.id],
          function(err) {
            if (err) {
              console.error('Error unassigning teacher:', err);
              return res.status(500).json({ error: 'Database error' });
            }

            res.json({ message: 'Successfully unassigned from subject' });
          }
        );
      }
    );
  });
});

// Admin: Get subjects for a specific class (shows ALL subjects with teacher assignments)
router.get('/class-subjects/:classId', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { classId } = req.params;

  // First, get class info to determine grade level
  db.get('SELECT grade_level FROM classes WHERE id = ?', [classId], (err, classInfo) => {
    if (err) {
      console.error('Error fetching class info:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!classInfo) {
      return res.status(404).json({ error: 'Class not found' });
    }

    const gradeLevel = classInfo.grade_level;
    console.log(`Fetching subjects for class ${classId}, grade level: ${gradeLevel}`);

    // Get all subjects for this grade level from subjects table
    const query = `
      SELECT 
        s.id as subject_id,
        s.name as subject_name,
        s.code as subject_code,
        ? as class_id,
        3 as periods_per_week,
        (SELECT t.teacher_id 
         FROM timetable t 
         WHERE t.class_id = ? AND t.subject_id = s.id 
         LIMIT 1) as teacher_id,
        (SELECT teach.first_name || ' ' || teach.last_name
         FROM timetable t
         JOIN teachers teach ON t.teacher_id = teach.id
         WHERE t.class_id = ? AND t.subject_id = s.id
         LIMIT 1) as teacher_name,
        (SELECT COUNT(DISTINCT ssr.student_id)
         FROM student_subject_registrations ssr
         JOIN academic_terms at ON ssr.academic_term_id = at.id
         WHERE ssr.subject_id = s.id 
         AND ssr.class_id = ? 
         AND ssr.status = 'active'
         AND at.is_current = 1) as enrolled_students
      FROM subjects s
      WHERE s.grade_level = ? AND s.is_mandatory = 1
      ORDER BY s.code, s.name
    `;

    db.all(query, [classId, classId, classId, classId, gradeLevel], (err, rows) => {
      if (err) {
        console.error('Error fetching class subjects:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      console.log(`Found ${rows.length} subjects for grade level ${gradeLevel}`);
      console.log('Subjects:', rows.map(r => r.subject_code).join(', '));
      res.json(rows);
    });
  });
});

// Admin: Assign teacher to a subject in a class
router.post('/assign-teacher', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { classId, subjectId, teacherId } = req.body;

  if (!classId || !subjectId) {
    return res.status(400).json({ error: 'Class ID and Subject ID required' });
  }

  // If assigning a teacher (not unassigning), check for duplicate assignment
  if (teacherId) {
    db.get(
      `SELECT COUNT(*) as count 
       FROM timetable 
       WHERE class_id = ? AND subject_id = ? AND teacher_id = ?`,
      [classId, subjectId, teacherId],
      (err, result) => {
        if (err) {
          console.error('Error checking for duplicates:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        if (result.count > 0) {
          return res.status(400).json({ 
            error: 'This teacher is already assigned to this subject in this class' 
          });
        }

        // Check if timetable exists for this class-subject combination
        db.get(
          'SELECT COUNT(*) as count FROM timetable WHERE class_id = ? AND subject_id = ?',
          [classId, subjectId],
          (err, timetableCheck) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            if (timetableCheck.count > 0) {
              // Timetable exists, update it
              db.run(
                'UPDATE timetable SET teacher_id = ? WHERE class_id = ? AND subject_id = ?',
                [teacherId, classId, subjectId],
                function(err) {
                  if (err) {
                    console.error('Error assigning teacher:', err);
                    return res.status(500).json({ error: 'Database error' });
                  }

                  res.json({ 
                    message: 'Teacher assigned successfully',
                    slotsUpdated: this.changes
                  });
                }
              );
            } else {
              // No timetable yet, create placeholder entries
              // This allows admin to pre-assign teachers before timetable generation
              const stmt = db.prepare(
                `INSERT INTO timetable (class_id, subject_id, teacher_id, day_of_week, period_number, start_time, end_time, academic_year)
                 VALUES (?, ?, ?, 'Monday', 1, '08:00', '09:00', ?)`
              );
              
              const currentYear = new Date().getFullYear();
              stmt.run([classId, subjectId, teacherId, currentYear], function(err) {
                if (err) {
                  console.error('Error creating timetable entry:', err);
                  return res.status(500).json({ error: 'Database error' });
                }

                res.json({ 
                  message: 'Teacher assigned successfully (placeholder created)',
                  slotsUpdated: 1
                });
              });
              stmt.finalize();
            }
          }
        );
      }
    );
  } else {
    // Unassigning teacher (set to NULL)
    db.run(
      'UPDATE timetable SET teacher_id = NULL WHERE class_id = ? AND subject_id = ?',
      [classId, subjectId],
      function(err) {
        if (err) {
          console.error('Error unassigning teacher:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'No timetable slots found for this subject' });
        }

        res.json({ 
          message: 'Teacher unassigned successfully',
          slotsUpdated: this.changes
        });
      }
    );
  }
});

// Admin: Get all subjects with their assigned teachers (for reporting)
router.get('/subject-teacher-report', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const query = `
    SELECT 
      s.id,
      s.code,
      s.name,
      s.grade_level,
      GROUP_CONCAT(DISTINCT c.name || ' ' || c.section) as classes,
      GROUP_CONCAT(DISTINCT t.first_name || ' ' || t.last_name) as teachers
    FROM subjects s
    LEFT JOIN timetable tt ON s.id = tt.subject_id
    LEFT JOIN classes c ON tt.class_id = c.id
    LEFT JOIN teachers t ON tt.teacher_id = t.id
    GROUP BY s.id, s.code, s.name, s.grade_level
    ORDER BY s.grade_level, s.code
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching subject-teacher report:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    console.log(`Returning ${rows.length} subjects for report`);
    res.json(rows);
  });
});

// Admin: Get subjects by class with assigned teachers
router.get('/subjects-by-class', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const query = `
    SELECT DISTINCT
      c.id as class_id,
      c.name as class_name,
      c.section as class_section,
      c.grade_level,
      ct.first_name || ' ' || ct.last_name as class_teacher_name,
      s.id as subject_id,
      s.code as subject_code,
      s.name as subject_name,
      (SELECT t.id 
       FROM timetable tt2 
       JOIN teachers t ON tt2.teacher_id = t.id 
       WHERE tt2.class_id = c.id AND tt2.subject_id = s.id 
       LIMIT 1) as teacher_id,
      (SELECT t.first_name || ' ' || t.last_name
       FROM timetable tt2 
       JOIN teachers t ON tt2.teacher_id = t.id 
       WHERE tt2.class_id = c.id AND tt2.subject_id = s.id 
       LIMIT 1) as teacher_name,
      (SELECT COUNT(DISTINCT ssr.student_id)
       FROM student_subject_registrations ssr
       JOIN academic_terms at ON ssr.academic_term_id = at.id
       WHERE ssr.subject_id = s.id 
       AND ssr.class_id = c.id 
       AND ssr.status = 'active'
       AND at.is_current = 1) as enrolled_students
    FROM classes c
    LEFT JOIN teachers ct ON c.class_teacher_id = ct.id
    CROSS JOIN subjects s ON s.grade_level = c.grade_level
    WHERE s.is_mandatory = 1
    ORDER BY c.grade_level, c.name, s.code
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching subjects by class:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    console.log(`Returning ${rows.length} class-subject combinations`);
    res.json(rows);
  });
});

module.exports = router;
