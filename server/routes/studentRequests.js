const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all leave requests (Admin only)
router.get('/leave', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { status, student_id } = req.query;

  let query = `
    SELECT lr.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           c.name as class_name,
           u.username as admission_number,
           reviewer.username as reviewed_by_username
    FROM leave_requests lr
    JOIN students s ON lr.student_id = s.id
    LEFT JOIN classes c ON s.class_id = c.id
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN users reviewer ON lr.reviewed_by = reviewer.id
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += ' AND lr.status = ?';
    params.push(status);
  }

  if (student_id) {
    query += ' AND lr.student_id = ?';
    params.push(student_id);
  }

  query += ' ORDER BY lr.created_at DESC';

  db.all(query, params, (err, requests) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(requests);
  });
});

// Get all withdrawal requests (Admin only)
router.get('/withdrawal', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { status, student_id } = req.query;

  let query = `
    SELECT wr.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           c.name as class_name,
           u.username as admission_number,
           reviewer.username as reviewed_by_username
    FROM withdrawal_requests wr
    JOIN students s ON wr.student_id = s.id
    LEFT JOIN classes c ON s.class_id = c.id
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN users reviewer ON wr.reviewed_by = reviewer.id
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += ' AND wr.status = ?';
    params.push(status);
  }

  if (student_id) {
    query += ' AND wr.student_id = ?';
    params.push(student_id);
  }

  query += ' ORDER BY wr.created_at DESC';

  db.all(query, params, (err, requests) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(requests);
  });
});

// Update leave request status (Admin only)
router.put('/leave/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { id } = req.params;
  const { status, admin_notes } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be approved or rejected' });
  }

  db.run(
    `UPDATE leave_requests 
     SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, admin_notes || null, req.user.id, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Leave request not found' });
      }
      res.json({ 
        message: `Leave request ${status} successfully`,
        status: status
      });
    }
  );
});

// Update withdrawal request status (Admin only)
router.put('/withdrawal/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { id } = req.params;
  const { status, admin_notes } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be approved or rejected' });
  }

  db.run(
    `UPDATE withdrawal_requests 
     SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, admin_notes || null, req.user.id, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Withdrawal request not found' });
      }
      res.json({ 
        message: `Withdrawal request ${status} successfully`,
        status: status
      });
    }
  );
});

// Get request statistics (Admin only)
router.get('/statistics', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.get(
    `SELECT 
      (SELECT COUNT(*) FROM leave_requests WHERE status = 'pending') as pending_leave,
      (SELECT COUNT(*) FROM leave_requests WHERE status = 'approved') as approved_leave,
      (SELECT COUNT(*) FROM leave_requests WHERE status = 'rejected') as rejected_leave,
      (SELECT COUNT(*) FROM withdrawal_requests WHERE status = 'pending') as pending_withdrawal,
      (SELECT COUNT(*) FROM withdrawal_requests WHERE status = 'approved') as approved_withdrawal,
      (SELECT COUNT(*) FROM withdrawal_requests WHERE status = 'rejected') as rejected_withdrawal`,
    [],
    (err, stats) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(stats);
    }
  );
});

module.exports = router;
