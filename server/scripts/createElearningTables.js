const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('Creating E-learning tables...');

db.serialize(() => {
  // Create assignments table
  db.run(`
    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      due_date DATETIME NOT NULL,
      total_marks INTEGER DEFAULT 100,
      attachment_url TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating assignments table:', err);
    } else {
      console.log('✓ Assignments table created');
    }
  });

  // Create assignment_submissions table
  db.run(`
    CREATE TABLE IF NOT EXISTS assignment_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assignment_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      submission_text TEXT,
      submission_file TEXT,
      submission_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      marks_obtained INTEGER,
      feedback TEXT,
      graded_at DATETIME,
      FOREIGN KEY (assignment_id) REFERENCES assignments(id),
      FOREIGN KEY (student_id) REFERENCES students(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating assignment_submissions table:', err);
    } else {
      console.log('✓ Assignment submissions table created');
    }
  });

  // Create cats table (Continuous Assessment Tests)
  db.run(`
    CREATE TABLE IF NOT EXISTS cats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      test_date DATETIME NOT NULL,
      duration INTEGER DEFAULT 60,
      total_marks INTEGER DEFAULT 100,
      attachment_url TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating cats table:', err);
    } else {
      console.log('✓ CATs table created');
    }
  });

  // Create notes table
  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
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
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating notes table:', err);
    } else {
      console.log('✓ Notes table created');
    }
  });

  // Add cat_id column to grades table if it doesn't exist
  db.run(`
    ALTER TABLE grades ADD COLUMN cat_id INTEGER REFERENCES cats(id)
  `, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error('Error adding cat_id to grades:', err);
    } else {
      console.log('✓ Grades table updated with cat_id column');
    }
  });
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err);
  } else {
    console.log('\n✓ E-learning tables created successfully!');
    console.log('Database connection closed.');
  }
});
