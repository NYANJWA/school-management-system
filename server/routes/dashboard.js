const express = require('express');
const { db } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all dashboard data in one call for faster loading
router.get('/all-data', authenticateToken, (req, res) => {
  const dashboardData = {
    stats: {},
    classDistribution: [],
    attendanceTrends: [],
    feeSummary: {}
  };

  let completedQueries = 0;
  const totalQueries = 4;

  const sendResponse = () => {
    completedQueries++;
    if (completedQueries === totalQueries) {
      res.json(dashboardData);
    }
  };

  // Get basic stats
  db.get(`
    SELECT 
      (SELECT COUNT(*) FROM students WHERE status = 'active') as totalStudents,
      (SELECT COUNT(*) FROM teachers WHERE status = 'active') as totalTeachers,
      (SELECT COUNT(*) FROM classes) as totalClasses
  `, (err, row) => {
    if (!err) {
      dashboardData.stats = row;
      
      // Get today's attendance in the same query
      const today = new Date().toISOString().split('T')[0];
      db.get(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
          SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        WHERE a.date = ? AND s.status != 'deleted'
      `, [today], (err2, attendanceRow) => {
        if (!err2) dashboardData.stats.todayAttendance = attendanceRow;
        sendResponse();
      });
    } else {
      sendResponse();
    }
  });

  // Get class distribution
  db.all(`
    SELECT 
      c.name || ' ' || COALESCE(c.section, '') as class_name,
      COUNT(s.id) as student_count
    FROM classes c
    LEFT JOIN students s ON c.id = s.class_id AND s.status = 'active'
    GROUP BY c.id
    ORDER BY c.grade_level, c.name
    LIMIT 10
  `, (err, rows) => {
    if (!err) dashboardData.classDistribution = rows;
    sendResponse();
  });

  // Get attendance trends (simplified)
  db.all(`
    SELECT 
      a.date,
      COUNT(*) as total,
      SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
      ROUND(SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as percentage
    FROM attendance a
    JOIN students s ON a.student_id = s.id
    WHERE a.date >= date('now', '-7 days') AND s.status != 'deleted'
    GROUP BY a.date
    ORDER BY a.date DESC
    LIMIT 7
  `, (err, rows) => {
    if (!err) dashboardData.attendanceTrends = rows;
    sendResponse();
  });

  // Get fee summary (simplified)
  db.get('SELECT name, academic_year FROM academic_terms WHERE is_current = 1', (err, currentTerm) => {
    if (err || !currentTerm) {
      dashboardData.feeSummary = { total_fees: 0, collected: 0, pending: 0 };
      sendResponse();
      return;
    }

    db.get(`
      SELECT 
        COALESCE(SUM(f.amount), 0) as total_fees,
        COALESCE(SUM(fp_sum.total_paid), 0) as collected,
        COALESCE(SUM(f.amount - COALESCE(fp_sum.total_paid, 0)), 0) as pending
      FROM fees f
      JOIN students s ON f.student_id = s.id
      LEFT JOIN (
        SELECT fee_id, SUM(amount_paid) as total_paid
        FROM fee_payments
        GROUP BY fee_id
      ) fp_sum ON f.id = fp_sum.fee_id
      WHERE s.status != 'deleted' AND f.term = ? AND f.academic_year = ?
    `, [currentTerm.name, currentTerm.academic_year], (err2, row) => {
      if (!err2) {
        dashboardData.feeSummary = {
          ...row,
          current_term: currentTerm.name,
          academic_year: currentTerm.academic_year
        };
      }
      sendResponse();
    });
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

// Get teacher dashboard data in one call
router.get('/teacher-data', authenticateToken, (req, res) => {
  const teacherData = {
    stats: {
      totalStudents: 0,
      totalClasses: 0,
      todayAttendance: { present: 0, total: 0 }
    },
    myClasses: [],
    recentGrades: [],
    todaySchedule: []
  };

  let completedQueries = 0;
  const totalQueries = 4;

  const sendResponse = () => {
    completedQueries++;
    if (completedQueries === totalQueries) {
      res.json(teacherData);
    }
  };

  // Get basic stats
  db.get(`
    SELECT 
      (SELECT COUNT(*) FROM students WHERE status = 'active') as totalStudents,
      (SELECT COUNT(*) FROM classes) as totalClasses
  `, (err, row) => {
    if (!err) teacherData.stats = { ...teacherData.stats, ...row };
    sendResponse();
  });

  // Get classes (limited)
  db.all(`
    SELECT c.*, COUNT(s.id) as student_count
    FROM classes c
    LEFT JOIN students s ON c.id = s.class_id AND s.status = 'active'
    GROUP BY c.id
    ORDER BY c.grade_level, c.name
    LIMIT 6
  `, (err, rows) => {
    if (!err) teacherData.myClasses = rows;
    sendResponse();
  });

  // Get recent grades (limited)
  db.all(`
    SELECT g.*, s.first_name || ' ' || s.last_name as student_name, sub.name as subject_name
    FROM grades g
    JOIN students s ON g.student_id = s.id
    JOIN subjects sub ON g.subject_id = sub.id
    WHERE s.status != 'deleted'
    ORDER BY g.created_at DESC
    LIMIT 5
  `, (err, rows) => {
    if (!err) teacherData.recentGrades = rows;
    sendResponse();
  });

  // Get today's schedule
  const today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
  db.all(`
    SELECT t.*, c.name as class_name, s.name as subject_name
    FROM timetable t
    JOIN classes c ON t.class_id = c.id
    JOIN subjects s ON t.subject_id = s.id
    WHERE t.day_of_week = ?
    ORDER BY t.start_time
    LIMIT 5
  `, [today], (err, rows) => {
    if (!err) teacherData.todaySchedule = rows;
    sendResponse();
  });
});

module.exports = router;