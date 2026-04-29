const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get all academic terms
router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM academic_terms ORDER BY academic_year DESC, start_date DESC',
    [],
    (err, terms) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(terms);
    }
  );
});

// Get current academic term
router.get('/current', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM academic_terms WHERE is_current = 1 ORDER BY created_at DESC LIMIT 1',
    [],
    (err, term) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!term) {
        return res.status(404).json({ error: 'No current academic term found' });
      }
      res.json(term);
    }
  );
});

// Create new academic term (admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, academic_year, start_date, end_date, is_current } = req.body;

  if (!name || !academic_year || !start_date || !end_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // If this is set as current, unset other current terms
  if (is_current) {
    db.run('UPDATE academic_terms SET is_current = 0', [], (updateErr) => {
      if (updateErr) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      createTerm();
    });
  } else {
    createTerm();
  }

  function createTerm() {
    db.run(
      `INSERT INTO academic_terms (name, academic_year, start_date, end_date, is_current) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, academic_year, start_date, end_date, is_current ? 1 : 0],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        res.status(201).json({
          message: 'Academic term created successfully',
          termId: this.lastID
        });
      }
    );
  }
});

// Update academic term (admin only)
router.put('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, academic_year, start_date, end_date, is_current } = req.body;

  if (!name || !academic_year || !start_date || !end_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // If this is set as current, unset other current terms
  if (is_current) {
    db.run('UPDATE academic_terms SET is_current = 0 WHERE id != ?', [req.params.id], (updateErr) => {
      if (updateErr) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      updateTerm();
    });
  } else {
    updateTerm();
  }

  function updateTerm() {
    db.run(
      `UPDATE academic_terms 
       SET name = ?, academic_year = ?, start_date = ?, end_date = ?, is_current = ?
       WHERE id = ?`,
      [name, academic_year, start_date, end_date, is_current ? 1 : 0, req.params.id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Academic term not found' });
        }
        
        res.json({ message: 'Academic term updated successfully' });
      }
    );
  }
});

// Delete academic term (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  // Check if term has any registrations
  db.get(
    'SELECT COUNT(*) as count FROM student_subject_registrations WHERE academic_term_id = ?',
    [req.params.id],
    (countErr, result) => {
      if (countErr) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (result.count > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete term with existing student registrations' 
        });
      }
      
      db.run('DELETE FROM academic_terms WHERE id = ?', [req.params.id], function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Academic term not found' });
        }
        
        res.json({ message: 'Academic term deleted successfully' });
      });
    }
  );
});

// Set current term (admin only)
router.post('/:id/set-current', authenticateToken, authorizeRoles('admin'), (req, res) => {
  // First, unset all current terms
  db.run('UPDATE academic_terms SET is_current = 0', [], (updateErr) => {
    if (updateErr) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    // Set the specified term as current
    db.run(
      'UPDATE academic_terms SET is_current = 1 WHERE id = ?',
      [req.params.id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Academic term not found' });
        }
        
        res.json({ message: 'Current term updated successfully' });
      }
    );
  });
});

module.exports = router;