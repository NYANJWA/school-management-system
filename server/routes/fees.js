const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all fees
router.get('/', authenticateToken, (req, res) => {
  const { student_id, status, academic_year, term } = req.query;
  let query = `
    SELECT f.*, 
           s.first_name || ' ' || s.last_name as student_name,
           s.roll_number,
           c.name as class_name,
           COALESCE(SUM(fp.amount_paid), 0) as total_paid,
           (f.amount - COALESCE(SUM(fp.amount_paid), 0)) as balance
    FROM fees f
    JOIN students s ON f.student_id = s.id
    LEFT JOIN classes c ON s.class_id = c.id
    LEFT JOIN fee_payments fp ON f.id = fp.fee_id
    WHERE s.status != 'deleted'
  `;
  const params = [];

  if (student_id) {
    query += ' AND f.student_id = ?';
    params.push(student_id);
  }

  if (status) {
    query += ' AND f.status = ?';
    params.push(status);
  }

  if (academic_year) {
    query += ' AND f.academic_year = ?';
    params.push(academic_year);
  }

  if (term) {
    query += ' AND f.term = ?';
    params.push(term);
  }

  query += ' GROUP BY f.id ORDER BY f.due_date DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get fee by ID
router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    `SELECT f.*, 
            s.first_name || ' ' || s.last_name as student_name,
            s.roll_number,
            COALESCE(SUM(fp.amount_paid), 0) as total_paid,
            (f.amount - COALESCE(SUM(fp.amount_paid), 0)) as balance
     FROM fees f
     JOIN students s ON f.student_id = s.id
     LEFT JOIN fee_payments fp ON f.id = fp.fee_id
     WHERE f.id = ? AND s.status != 'deleted'
     GROUP BY f.id`,
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'Fee record not found' });
      }
      res.json(row);
    }
  );
});

// Get fee payments for a fee
router.get('/:id/payments', authenticateToken, (req, res) => {
  db.all(
    `SELECT fp.*, u.username as received_by_name
     FROM fee_payments fp
     LEFT JOIN users u ON fp.received_by = u.id
     WHERE fp.fee_id = ?
     ORDER BY fp.payment_date DESC`,
    [req.params.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Create fee record
router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { student_id, fee_type, amount, due_date, status, academic_year } = req.body;

  if (!student_id || !fee_type || !amount) {
    return res.status(400).json({ error: 'Student ID, fee type, and amount required' });
  }

  db.run(
    'INSERT INTO fees (student_id, fee_type, amount, due_date, status, academic_year) VALUES (?, ?, ?, ?, ?, ?)',
    [student_id, fee_type, amount, due_date, status || 'pending', academic_year],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({
        message: 'Fee record created successfully',
        feeId: this.lastID
      });
    }
  );
});

// Update fee record
router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { student_id, fee_type, amount, due_date, status, academic_year } = req.body;

  db.run(
    `UPDATE fees SET 
      student_id = ?, fee_type = ?, amount = ?, due_date = ?, status = ?, academic_year = ?
    WHERE id = ?`,
    [student_id, fee_type, amount, due_date, status, academic_year, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Fee record not found' });
      }
      res.json({ message: 'Fee record updated successfully' });
    }
  );
});

// Record payment
router.post('/payment', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { fee_id, amount_paid, payment_date, payment_method, transaction_id, remarks } = req.body;

  if (!fee_id || !amount_paid || !payment_date) {
    return res.status(400).json({ error: 'Fee ID, amount paid, and payment date required' });
  }

  db.serialize(() => {
    // Insert payment
    db.run(
      `INSERT INTO fee_payments (fee_id, amount_paid, payment_date, payment_method, transaction_id, remarks, received_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [fee_id, amount_paid, payment_date, payment_method, transaction_id, remarks, req.user.id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        // Check if fee is fully paid
        db.get(
          `SELECT f.amount, COALESCE(SUM(fp.amount_paid), 0) as total_paid
           FROM fees f
           LEFT JOIN fee_payments fp ON f.id = fp.fee_id
           WHERE f.id = ?
           GROUP BY f.id`,
          [fee_id],
          (err, row) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            // Update fee status
            const newStatus = row.total_paid >= row.amount ? 'paid' : 'partial';
            db.run('UPDATE fees SET status = ? WHERE id = ?', [newStatus, fee_id]);

            res.status(201).json({
              message: 'Payment recorded successfully',
              paymentId: this.lastID,
              feeStatus: newStatus
            });
          }
        );
      }
    );
  });
});

// Delete fee record
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.run('DELETE FROM fees WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Fee record not found' });
    }
    res.json({ message: 'Fee record deleted successfully' });
  });
});

module.exports = router;
