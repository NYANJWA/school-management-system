const express = require('express');
const router = express.Router();
const { db } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/staff');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'staff-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, JPG, PNG) are allowed'));
    }
  }
});

// Get all supporting staff
router.get('/', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { status, department, search } = req.query;
  
  let query = 'SELECT * FROM supporting_staff WHERE 1=1';
  const params = [];

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (department) {
    query += ' AND department = ?';
    params.push(department);
  }

  if (search) {
    query += ' AND (first_name LIKE ? OR last_name LIKE ? OR staff_number LIKE ? OR position LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY first_name, last_name';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching supporting staff:', err);
      return res.status(500).json({ error: 'Error fetching supporting staff' });
    }
    res.json(rows);
  });
});

// Get single staff member
router.get('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM supporting_staff WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching staff member:', err);
      return res.status(500).json({ error: 'Error fetching staff member' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Staff member not found' });
    }
    res.json(row);
  });
});

// Add new supporting staff
router.post('/', authenticateToken, authorizeRoles('admin'), upload.single('profile_image'), (req, res) => {
  const {
    staff_number,
    first_name,
    last_name,
    email,
    phone,
    id_number,
    position,
    department,
    date_of_birth,
    gender,
    address,
    hire_date,
    salary
  } = req.body;

  // Validation
  if (!staff_number || !first_name || !last_name || !position || !hire_date) {
    return res.status(400).json({ error: 'Staff number, names, position, and hire date are required' });
  }

  const profile_image = req.file ? req.file.filename : null;

  const query = `
    INSERT INTO supporting_staff (
      staff_number, first_name, last_name, email, phone, id_number,
      position, department, date_of_birth, gender, address, hire_date,
      salary, profile_image, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
  `;

  const params = [
    staff_number, first_name, last_name, email, phone, id_number,
    position, department, date_of_birth, gender, address, hire_date,
    salary, profile_image
  ];

  db.run(query, params, function(err) {
    if (err) {
      console.error('Error adding supporting staff:', err);
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Staff number, email, or ID number already exists' });
      }
      return res.status(500).json({ error: 'Error adding supporting staff' });
    }

    res.status(201).json({
      message: 'Supporting staff added successfully',
      id: this.lastID
    });
  });
});

// Update supporting staff
router.put('/:id', authenticateToken, authorizeRoles('admin'), upload.single('profile_image'), (req, res) => {
  const { id } = req.params;
  const {
    staff_number,
    first_name,
    last_name,
    email,
    phone,
    id_number,
    position,
    department,
    date_of_birth,
    gender,
    address,
    hire_date,
    salary,
    status
  } = req.body;

  // Get current staff data
  db.get('SELECT * FROM supporting_staff WHERE id = ?', [id], (err, currentStaff) => {
    if (err) {
      console.error('Error fetching staff:', err);
      return res.status(500).json({ error: 'Error fetching staff' });
    }
    if (!currentStaff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    let profile_image = currentStaff.profile_image;

    // If new image uploaded, delete old one
    if (req.file) {
      if (currentStaff.profile_image) {
        const oldImagePath = path.join(__dirname, '../../uploads/staff', currentStaff.profile_image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      profile_image = req.file.filename;
    }

    const query = `
      UPDATE supporting_staff SET
        staff_number = ?, first_name = ?, last_name = ?, email = ?,
        phone = ?, id_number = ?, position = ?, department = ?,
        date_of_birth = ?, gender = ?, address = ?, hire_date = ?,
        salary = ?, status = ?, profile_image = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    const params = [
      staff_number, first_name, last_name, email, phone, id_number,
      position, department, date_of_birth, gender, address, hire_date,
      salary, status, profile_image, id
    ];

    db.run(query, params, function(err) {
      if (err) {
        console.error('Error updating supporting staff:', err);
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Staff number, email, or ID number already exists' });
        }
        return res.status(500).json({ error: 'Error updating supporting staff' });
      }

      res.json({ message: 'Supporting staff updated successfully' });
    });
  });
});

// Delete supporting staff
router.delete('/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { id } = req.params;

  // Get staff data to delete profile image
  db.get('SELECT profile_image FROM supporting_staff WHERE id = ?', [id], (err, staff) => {
    if (err) {
      console.error('Error fetching staff:', err);
      return res.status(500).json({ error: 'Error fetching staff' });
    }
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    // Delete profile image if exists
    if (staff.profile_image) {
      const imagePath = path.join(__dirname, '../../uploads/staff', staff.profile_image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Delete staff record
    db.run('DELETE FROM supporting_staff WHERE id = ?', [id], function(err) {
      if (err) {
        console.error('Error deleting supporting staff:', err);
        return res.status(500).json({ error: 'Error deleting supporting staff' });
      }

      res.json({ message: 'Supporting staff deleted successfully' });
    });
  });
});

// Get departments list
router.get('/meta/departments', authenticateToken, authorizeRoles('admin'), (req, res) => {
  db.all(
    'SELECT DISTINCT department FROM supporting_staff WHERE department IS NOT NULL ORDER BY department',
    [],
    (err, rows) => {
      if (err) {
        console.error('Error fetching departments:', err);
        return res.status(500).json({ error: 'Error fetching departments' });
      }
      const departments = rows.map(row => row.department);
      res.json(departments);
    }
  );
});

module.exports = router;
