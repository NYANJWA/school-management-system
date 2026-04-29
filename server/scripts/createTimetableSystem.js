const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('Creating CBC Timetable System...');

db.serialize(() => {
  // Create timetable_templates table (CBC curriculum structure)
  db.run(`
    CREATE TABLE IF NOT EXISTS timetable_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grade_level TEXT NOT NULL,
      subject_code TEXT NOT NULL,
      periods_per_week INTEGER NOT NULL,
      duration_minutes INTEGER DEFAULT 40,
      is_mandatory INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(grade_level, subject_code)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating timetable_templates table:', err);
    } else {
      console.log('✓ Timetable templates table created');
    }
  });

  // Create class_subjects table (links teachers to subjects in classes)
  db.run(`
    CREATE TABLE IF NOT EXISTS class_subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER,
      periods_per_week INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id),
      UNIQUE(class_id, subject_id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating class_subjects table:', err);
    } else {
      console.log('✓ Class subjects table created');
    }
  });

  // Update timetable table structure
  db.run(`
    CREATE TABLE IF NOT EXISTS timetable_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER,
      day_of_week TEXT NOT NULL,
      period_number INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      room_number TEXT,
      academic_year TEXT,
      term TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id),
      UNIQUE(class_id, day_of_week, period_number, academic_year, term)
    )
  `, (err) => {
    if (err && !err.message.includes('already exists')) {
      console.error('Error creating timetable_new table:', err);
    } else {
      console.log('✓ Timetable table structure ready');
    }
  });

  // Insert CBC curriculum templates
  console.log('\nInserting CBC curriculum templates...');

  const cbcTemplates = [
    // Pre-Primary (PP1 & PP2)
    { grade: 'PP1', subject: 'PP-LAN-001', periods: 5 }, // Language Activities
    { grade: 'PP1', subject: 'PP-MAT-001', periods: 5 }, // Mathematical Activities
    { grade: 'PP1', subject: 'PP-ENV-001', periods: 4 }, // Environmental Activities
    { grade: 'PP1', subject: 'PP-PSY-001', periods: 3 }, // Psychomotor Activities
    { grade: 'PP1', subject: 'PP-CRE-001', periods: 2 }, // Religious Education
    
    { grade: 'PP2', subject: 'PP-LAN-002', periods: 5 },
    { grade: 'PP2', subject: 'PP-MAT-002', periods: 5 },
    { grade: 'PP2', subject: 'PP-ENV-002', periods: 4 },
    { grade: 'PP2', subject: 'PP-PSY-002', periods: 3 },
    { grade: 'PP2', subject: 'PP-CRE-002', periods: 2 },

    // Lower Primary (Grade 1-3)
    { grade: 'Grade 1', subject: 'LP-ENG-001', periods: 5 }, // English
    { grade: 'Grade 1', subject: 'LP-KIS-001', periods: 4 }, // Kiswahili
    { grade: 'Grade 1', subject: 'LP-MAT-001', periods: 5 }, // Mathematics
    { grade: 'Grade 1', subject: 'LP-ENV-001', periods: 3 }, // Environmental Activities
    { grade: 'Grade 1', subject: 'LP-CRE-001', periods: 2 }, // CRE
    { grade: 'Grade 1', subject: 'LP-MUS-001', periods: 2 }, // Music
    { grade: 'Grade 1', subject: 'LP-PHE-001', periods: 2 }, // Physical Education
    { grade: 'Grade 1', subject: 'LP-ART-001', periods: 2 }, // Creative Arts

    { grade: 'Grade 2', subject: 'LP-ENG-002', periods: 5 },
    { grade: 'Grade 2', subject: 'LP-KIS-002', periods: 4 },
    { grade: 'Grade 2', subject: 'LP-MAT-002', periods: 5 },
    { grade: 'Grade 2', subject: 'LP-ENV-002', periods: 3 },
    { grade: 'Grade 2', subject: 'LP-CRE-002', periods: 2 },
    { grade: 'Grade 2', subject: 'LP-MUS-002', periods: 2 },
    { grade: 'Grade 2', subject: 'LP-PHE-002', periods: 2 },
    { grade: 'Grade 2', subject: 'LP-ART-002', periods: 2 },

    { grade: 'Grade 3', subject: 'LP-ENG-003', periods: 5 },
    { grade: 'Grade 3', subject: 'LP-KIS-003', periods: 4 },
    { grade: 'Grade 3', subject: 'LP-MAT-003', periods: 5 },
    { grade: 'Grade 3', subject: 'LP-ENV-003', periods: 3 },
    { grade: 'Grade 3', subject: 'LP-CRE-003', periods: 2 },
    { grade: 'Grade 3', subject: 'LP-MUS-003', periods: 2 },
    { grade: 'Grade 3', subject: 'LP-PHE-003', periods: 2 },
    { grade: 'Grade 3', subject: 'LP-ART-003', periods: 2 },

    // Upper Primary (Grade 4-6)
    { grade: 'Grade 4', subject: 'UP-ENG-001', periods: 5 },
    { grade: 'Grade 4', subject: 'UP-KIS-001', periods: 4 },
    { grade: 'Grade 4', subject: 'UP-MAT-001', periods: 5 },
    { grade: 'Grade 4', subject: 'UP-SCI-001', periods: 4 }, // Integrated Science
    { grade: 'Grade 4', subject: 'UP-SSS-001', periods: 3 }, // Social Studies
    { grade: 'Grade 4', subject: 'UP-CRE-001', periods: 2 },
    { grade: 'Grade 4', subject: 'UP-MUS-001', periods: 2 },
    { grade: 'Grade 4', subject: 'UP-PHE-001', periods: 2 },
    { grade: 'Grade 4', subject: 'UP-ART-001', periods: 2 },

    { grade: 'Grade 5', subject: 'UP-ENG-002', periods: 5 },
    { grade: 'Grade 5', subject: 'UP-KIS-002', periods: 4 },
    { grade: 'Grade 5', subject: 'UP-MAT-002', periods: 5 },
    { grade: 'Grade 5', subject: 'UP-SCI-002', periods: 4 },
    { grade: 'Grade 5', subject: 'UP-SSS-002', periods: 3 },
    { grade: 'Grade 5', subject: 'UP-CRE-002', periods: 2 },
    { grade: 'Grade 5', subject: 'UP-MUS-002', periods: 2 },
    { grade: 'Grade 5', subject: 'UP-PHE-002', periods: 2 },
    { grade: 'Grade 5', subject: 'UP-ART-002', periods: 2 },

    { grade: 'Grade 6', subject: 'UP-ENG-003', periods: 5 },
    { grade: 'Grade 6', subject: 'UP-KIS-003', periods: 4 },
    { grade: 'Grade 6', subject: 'UP-MAT-003', periods: 5 },
    { grade: 'Grade 6', subject: 'UP-SCI-003', periods: 4 },
    { grade: 'Grade 6', subject: 'UP-SSS-003', periods: 3 },
    { grade: 'Grade 6', subject: 'UP-CRE-003', periods: 2 },
    { grade: 'Grade 6', subject: 'UP-MUS-003', periods: 2 },
    { grade: 'Grade 6', subject: 'UP-PHE-003', periods: 2 },
    { grade: 'Grade 6', subject: 'UP-ART-003', periods: 2 },

    // Junior Secondary (Grade 7-9)
    { grade: 'Grade 7', subject: 'JS-ENG-001', periods: 5 },
    { grade: 'Grade 7', subject: 'JS-KIS-001', periods: 4 },
    { grade: 'Grade 7', subject: 'JS-MAT-001', periods: 5 },
    { grade: 'Grade 7', subject: 'JS-SCI-001', periods: 4 },
    { grade: 'Grade 7', subject: 'JS-SSS-001', periods: 3 },
    { grade: 'Grade 7', subject: 'JS-CRE-001', periods: 2 },
    { grade: 'Grade 7', subject: 'JS-AGR-001', periods: 2 }, // Agriculture
    { grade: 'Grade 7', subject: 'JS-BST-001', periods: 2 }, // Business Studies
    { grade: 'Grade 7', subject: 'JS-PHE-001', periods: 2 },

    { grade: 'Grade 8', subject: 'JS-ENG-002', periods: 5 },
    { grade: 'Grade 8', subject: 'JS-KIS-002', periods: 4 },
    { grade: 'Grade 8', subject: 'JS-MAT-002', periods: 5 },
    { grade: 'Grade 8', subject: 'JS-SCI-002', periods: 4 },
    { grade: 'Grade 8', subject: 'JS-SSS-002', periods: 3 },
    { grade: 'Grade 8', subject: 'JS-CRE-002', periods: 2 },
    { grade: 'Grade 8', subject: 'JS-AGR-002', periods: 2 },
    { grade: 'Grade 8', subject: 'JS-BST-002', periods: 2 },
    { grade: 'Grade 8', subject: 'JS-PHE-002', periods: 2 },

    { grade: 'Grade 9', subject: 'JS-ENG-003', periods: 5 },
    { grade: 'Grade 9', subject: 'JS-KIS-003', periods: 4 },
    { grade: 'Grade 9', subject: 'JS-MAT-003', periods: 5 },
    { grade: 'Grade 9', subject: 'JS-SCI-003', periods: 4 },
    { grade: 'Grade 9', subject: 'JS-SSS-003', periods: 3 },
    { grade: 'Grade 9', subject: 'JS-CRE-003', periods: 2 },
    { grade: 'Grade 9', subject: 'JS-AGR-003', periods: 2 },
    { grade: 'Grade 9', subject: 'JS-BST-003', periods: 2 },
    { grade: 'Grade 9', subject: 'JS-PHE-003', periods: 2 }
  ];

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO timetable_templates (grade_level, subject_code, periods_per_week)
    VALUES (?, ?, ?)
  `);

  cbcTemplates.forEach(template => {
    stmt.run(template.grade, template.subject, template.periods);
  });

  stmt.finalize(() => {
    console.log(`✓ Inserted ${cbcTemplates.length} CBC curriculum templates`);
  });
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err);
  } else {
    console.log('\n✓ CBC Timetable System created successfully!');
    console.log('Database connection closed.');
  }
});
