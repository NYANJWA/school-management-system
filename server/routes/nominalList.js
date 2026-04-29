const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get Class Nominal List Data (JSON)
router.get('/class/:classId', authenticateToken, authorizeRoles('admin', 'teacher'), (req, res) => {
  const { classId } = req.params;

  console.log('Getting nominal list data for class:', classId);

  // Get class information
  db.get(
    'SELECT * FROM classes WHERE id = ?',
    [classId],
    (err, classInfo) => {
      if (err) {
        console.error('Database error fetching class:', err);
        return res.status(500).json({ error: 'Database error fetching class' });
      }

      if (!classInfo) {
        console.error('Class not found for ID:', classId);
        return res.status(404).json({ error: 'Class not found' });
      }

      console.log('Class found:', classInfo.name);

      // Get all active students in this class
      db.all(
        `SELECT 
          s.id,
          s.first_name,
          s.last_name,
          s.roll_number,
          s.gender,
          s.date_of_birth,
          s.parent_name,
          s.parent_phone,
          u.username as admission_number
        FROM students s
        LEFT JOIN users u ON s.user_id = u.id
        WHERE s.class_id = ? AND s.status != 'deleted'
        ORDER BY s.roll_number, s.first_name, s.last_name`,
        [classId],
        (err, students) => {
          if (err) {
            console.error('Error fetching students:', err);
            return res.status(500).json({ error: 'Database error fetching students' });
          }

          console.log('Students found:', students.length);

          // Return JSON data
          res.json({
            classInfo: {
              id: classInfo.id,
              name: classInfo.name,
              section: classInfo.section,
              grade_level: classInfo.grade_level,
              academic_year: classInfo.academic_year || new Date().getFullYear(),
              room_number: classInfo.room_number,
              capacity: classInfo.capacity
            },
            students: students.map((s, index) => ({
              no: index + 1,
              id: s.id,
              admission_number: s.admission_number || 'N/A',
              first_name: s.first_name,
              last_name: s.last_name,
              full_name: `${s.first_name} ${s.last_name}`,
              roll_number: s.roll_number || '-',
              gender: s.gender || 'N/A',
              date_of_birth: s.date_of_birth,
              parent_name: s.parent_name || 'N/A',
              parent_phone: s.parent_phone || 'N/A'
            })),
            totalStudents: students.length,
            generatedAt: new Date().toISOString()
          });
        }
      );
    }
  );
});

module.exports = router;
