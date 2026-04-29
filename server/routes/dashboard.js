const express = require('express');
const { db } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics
router.get('/stats', authenticateToken, (req, res) => {
  const stats = {};

  db.serialize(() => {
    // Total students
    db.get('SELECT COUNT(*) as count FROM students WHERE status = "active"', (err, row) => {
      if (!err) stats.totalStudents = row.count;
    });

    // Total teachers
    db.get('SELECT COUNT(*) as count FROM teachers WHERE status = "active"', (err, row) => {
      if (!err) stats.totalTeachers = row.count;
    });

    // Total classes
    db.get('SELECT COUNT(*) as count FROM classes', (err, row) => {
      if (!err) stats.totalClasses = row.count;
    });

    // Today's attendance
    const today = new Date().toISOString().split('T')[0];
    db.get(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       WHERE a.date = ? AND s.status != 'deleted'`,
      [today],
      (err, row) => {
        if (!err) stats.todayAttendance = row;
      }
    );

    // Pending fees
    db.get(
      `SELECT 
        COUNT(*) as count,
        SUM(f.amount - COALESCE((SELECT SUM(amount_paid) FROM fee_payments WHERE fee_id = f.id), 0)) as total
       FROM fees f
       JOIN students s ON f.student_id = s.id
       WHERE f.status != 'paid' AND s.status != 'deleted'`,
      (err, row) => {
        if (!err) stats.pendingFees = row;
      }
    );

    // Recent activities (last 10)
    db.all(
      `SELECT 'attendance' as type, a.date as activity_date, COUNT(*) as count
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       WHERE s.status != 'deleted'
       GROUP BY a.date
       ORDER BY a.date DESC
       LIMIT 5`,
      (err, rows) => {
        if (!err) stats.recentActivities = rows;
        res.json(stats);
      }
    );
  });
});

// Get class-wise student count
router.get('/class-distribution', authenticateToken, (req, res) => {
  db.all(
    `SELECT 
      c.name || ' ' || COALESCE(c.section, '') as class_name,
      COUNT(s.id) as student_count
     FROM classes c
     LEFT JOIN students s ON c.id = s.class_id AND s.status = 'active'
     GROUP BY c.id
     ORDER BY c.grade_level, c.name`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get attendance trends (last 7 days)
router.get('/attendance-trends', authenticateToken, (req, res) => {
  db.all(
    `SELECT 
      a.date,
      COUNT(*) as total,
      SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
      ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as percentage
     FROM attendance a
     JOIN students s ON a.student_id = s.id
     WHERE a.date >= date('now', '-7 days') AND s.status != 'deleted'
     GROUP BY a.date
     ORDER BY a.date DESC`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get fee collection summary (current term only)
router.get('/fee-summary', authenticateToken, (req, res) => {
  // First get the current academic term
  db.get('SELECT name, academic_year FROM academic_terms WHERE is_current = 1', (err, currentTerm) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!currentTerm) {
      // No current term set, return zeros
      return res.json({
        total_fees: 0,
        collected: 0,
        pending: 0,
        current_term: null
      });
    }

    // Get fee summary for current term only
    db.get(
      `SELECT 
        SUM(f.amount) as total_fees,
        SUM(COALESCE(fp_sum.total_paid, 0)) as collected,
        SUM(f.amount - COALESCE(fp_sum.total_paid, 0)) as pending
       FROM fees f
       JOIN students s ON f.student_id = s.id
       LEFT JOIN (
         SELECT fee_id, SUM(amount_paid) as total_paid
         FROM fee_payments
         GROUP BY fee_id
       ) fp_sum ON f.id = fp_sum.fee_id
       WHERE s.status != 'deleted'
         AND f.term = ?
         AND f.academic_year = ?`,
      [currentTerm.name, currentTerm.academic_year],
      (err, row) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json({
          ...row,
          current_term: currentTerm.name,
          academic_year: currentTerm.academic_year
        });
      }
    );
  });
});

module.exports = router;
