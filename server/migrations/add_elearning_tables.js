const { db } = require('../config/database');

// Create e-learning related tables and add missing columns
function createElearningTables() {
  console.log('Creating e-learning tables and adding missing columns...');

  // Add extension_reason column to assignments table
  db.run(`ALTER TABLE assignments ADD COLUMN extension_reason TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.log('Note: extension_reason column may already exist in assignments table');
    }
  });

  // Add extension_reason column to cats table
  db.run(`ALTER TABLE cats ADD COLUMN extension_reason TEXT`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.log('Note: extension_reason column may already exist in cats table');
    }
  });

  // Add submission_type column to assignments table
  db.run(`ALTER TABLE assignments ADD COLUMN submission_type TEXT DEFAULT 'file'`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.log('Note: submission_type column may already exist in assignments table');
    }
  });

  // Add submission_type column to cats table
  db.run(`ALTER TABLE cats ADD COLUMN submission_type TEXT DEFAULT 'file'`, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.log('Note: submission_type column may already exist in cats table');
    }
  });

  // Create assignment_submissions table
  db.run(`CREATE TABLE IF NOT EXISTS assignment_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    submission_text TEXT,
    submission_file TEXT,
    submission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    marks_obtained INTEGER,
    graded_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  )`, (err) => {
    if (err) {
      console.error('Error creating assignment_submissions table:', err);
    } else {
      console.log('✓ assignment_submissions table ready');
    }
  });

  // Create cat_submissions table
  db.run(`CREATE TABLE IF NOT EXISTS cat_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cat_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    submission_text TEXT,
    submission_file TEXT,
    submission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    marks_obtained INTEGER,
    graded_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cat_id) REFERENCES cats(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  )`, (err) => {
    if (err) {
      console.error('Error creating cat_submissions table:', err);
    } else {
      console.log('✓ cat_submissions table ready');
    }
  });

  // Create assignments table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    due_date DATETIME NOT NULL,
    total_marks INTEGER NOT NULL,
    attachment_url TEXT,
    submission_type TEXT DEFAULT 'file',
    extension_reason TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
  )`, (err) => {
    if (err) {
      console.error('Error creating assignments table:', err);
    } else {
      console.log('✓ assignments table ready');
    }
  });

  // Create cats table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS cats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    test_date DATETIME NOT NULL,
    duration INTEGER NOT NULL,
    total_marks INTEGER NOT NULL,
    attachment_url TEXT,
    submission_type TEXT DEFAULT 'file',
    extension_reason TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
  )`, (err) => {
    if (err) {
      console.error('Error creating cats table:', err);
    } else {
      console.log('✓ cats table ready');
    }
  });

  // Create notes table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    subject_id INTEGER NOT NULL,
    teacher_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    attachment_url TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
  )`, (err) => {
    if (err) {
      console.error('Error creating notes table:', err);
    } else {
      console.log('✓ notes table ready');
    }
  });

  console.log('E-learning tables setup completed!');
}

module.exports = { createElearningTables };