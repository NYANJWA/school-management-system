const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbDir = path.join(__dirname, '../../database');
const dbPath = path.join(dbDir, 'school.db');

// Create database directory if it doesn't exist
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

const initialize = () => {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Students table
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      date_of_birth DATE,
      gender TEXT,
      address TEXT,
      phone TEXT,
      parent_name TEXT,
      parent_phone TEXT,
      parent_email TEXT,
      admission_date DATE,
      class_id INTEGER,
      roll_number TEXT,
      blood_group TEXT,
      photo_url TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (class_id) REFERENCES classes(id)
    )`);

    // Teachers table
    db.run(`CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      date_of_birth DATE,
      gender TEXT,
      address TEXT,
      phone TEXT NOT NULL,
      email TEXT,
      qualification TEXT,
      experience_years INTEGER,
      joining_date DATE,
      subject_specialization TEXT,
      salary REAL,
      photo_url TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Classes table
    db.run(`CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      section TEXT,
      grade_level INTEGER,
      class_teacher_id INTEGER,
      room_number TEXT,
      capacity INTEGER,
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_teacher_id) REFERENCES teachers(id)
    )`);

    // Subjects table
    db.run(`CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Class subjects (many-to-many)
    db.run(`CREATE TABLE IF NOT EXISTS class_subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER,
      subject_id INTEGER,
      teacher_id INTEGER,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )`);

    // Attendance table
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      class_id INTEGER,
      date DATE NOT NULL,
      status TEXT NOT NULL,
      remarks TEXT,
      marked_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (marked_by) REFERENCES users(id)
    )`);

    // Grades table
    db.run(`CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      class_id INTEGER,
      exam_type TEXT,
      marks_obtained REAL,
      total_marks REAL,
      grade TEXT,
      remarks TEXT,
      exam_date DATE,
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (class_id) REFERENCES classes(id)
    )`);

    // Timetable table
    db.run(`CREATE TABLE IF NOT EXISTS timetable (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER NOT NULL,
      day_of_week TEXT NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      room_number TEXT,
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )`);

    // Fees table
    db.run(`CREATE TABLE IF NOT EXISTS fees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      fee_type TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date DATE,
      status TEXT DEFAULT 'pending',
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Fee payments table
    db.run(`CREATE TABLE IF NOT EXISTS fee_payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fee_id INTEGER NOT NULL,
      amount_paid REAL NOT NULL,
      payment_date DATE NOT NULL,
      payment_method TEXT,
      transaction_id TEXT,
      remarks TEXT,
      received_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (fee_id) REFERENCES fees(id),
      FOREIGN KEY (received_by) REFERENCES users(id)
    )`);

    // Leave requests table
    db.run(`CREATE TABLE IF NOT EXISTS leave_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      leave_type TEXT NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      reason TEXT,
      supporting_document TEXT,
      status TEXT DEFAULT 'pending',
      admin_remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Withdrawal requests table
    db.run(`CREATE TABLE IF NOT EXISTS withdrawal_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      reason TEXT NOT NULL,
      withdrawal_date DATE,
      supporting_document TEXT,
      status TEXT DEFAULT 'pending',
      admin_remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Subject evaluations table
    db.run(`CREATE TABLE IF NOT EXISTS subject_evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      teacher_id INTEGER NOT NULL,
      responses TEXT NOT NULL,
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )`);

    // Academic terms table
    db.run(`CREATE TABLE IF NOT EXISTS academic_terms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      academic_year TEXT NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      is_current BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Class subject curriculum (defines which subjects are available for each class)
    db.run(`CREATE TABLE IF NOT EXISTS class_curriculum (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      is_mandatory BOOLEAN DEFAULT 1,
      grade_level INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id)
    )`);

    // Student subject registrations (tracks which subjects students are registered for in each term)
    db.run(`CREATE TABLE IF NOT EXISTS student_subject_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      subject_id INTEGER NOT NULL,
      class_id INTEGER NOT NULL,
      academic_term_id INTEGER NOT NULL,
      registration_date DATE DEFAULT CURRENT_DATE,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (subject_id) REFERENCES subjects(id),
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (academic_term_id) REFERENCES academic_terms(id),
      UNIQUE(student_id, subject_id, academic_term_id)
    )`);

    // Insert default users (admin and sample teacher only)
    const defaultPassword = bcrypt.hashSync('admin123', 10);
    const teacherPassword = bcrypt.hashSync('teacher123', 10);

    db.run(`INSERT OR IGNORE INTO users (username, password, role, email) VALUES (?, ?, ?, ?)`,
      ['admin', defaultPassword, 'admin', 'admin@school.com']);

    db.run(`INSERT OR IGNORE INTO users (username, password, role, email) VALUES (?, ?, ?, ?)`,
      ['teacher1', teacherPassword, 'teacher', 'teacher1@school.com']);

    // Note: Student accounts are only created by admin through the student registration process
    // No default student accounts are created during initialization

    // Insert sample subjects based on Kenyan curriculum
    const subjects = [
      // Pre-Primary Subjects (Play Group, PP1, PP2)
      ['Language Activities', 'PP-LA-001'],
      ['Mathematical Activities', 'PP-MA-002'],
      ['Environmental Activities', 'PP-EA-003'],
      ['Creative Activities', 'PP-CA-004'],
      ['Religious Education Activities', 'PP-REA-005'],
      ['Pre Braille Activities', 'PP-PBA-006'],
      
      // Lower-Primary Subjects (G1, G2, G3)
      ['Literacy Activities', 'LP-LIT-001'],
      ['Braille Literacy Activities', 'LP-BLA-002'],
      ['Kiswahili Language Activities', 'LP-KLA-003'],
      ['Kenya Sign Language', 'LP-KSL-004'],
      ['English Language Activities', 'LP-ELA-005'],
      ['Mathematical Activities', 'LP-MA-006'],
      ['Environmental Activities', 'LP-EA-007'],
      ['Hygiene and Nutrition Activities', 'LP-HNA-008'],
      ['Religious Education Activities', 'LP-REA-009'],
      ['Movement and Creative Activities', 'LP-MCA-010'],
      
      // Upper-Primary Subjects (G4, G5, G6)
      ['English', 'UP-ENG-001'],
      ['Kiswahili', 'UP-KIS-002'],
      ['Kenya Sign Language', 'UP-KSL-003'],
      ['Home Science', 'UP-HS-004'],
      ['Agriculture', 'UP-AGR-005'],
      ['Science and Technology', 'UP-ST-006'],
      ['Mathematics', 'UP-MATH-007'],
      ['Religious Education (CRE)', 'UP-CRE-008'],
      ['Religious Education (IRE)', 'UP-IRE-009'],
      ['Religious Education (HRE)', 'UP-HRE-010'],
      ['Creative Arts', 'UP-CART-011'],
      ['Physical and Health Education', 'UP-PHE-012'],
      ['Social Studies', 'UP-SS-013'],
      
      // Junior Secondary School Subjects (G7, G8, G9)
      ['English', 'JS-ENG-001'],
      ['Kiswahili', 'JS-KIS-002'],
      ['Kenya Sign Language', 'JS-KSL-003'],
      ['Mathematics', 'JS-MATH-004'],
      ['Integrated Science', 'JS-IS-005'],
      ['Health Education', 'JS-HE-006'],
      ['Pre-Technical', 'JS-PT-007'],
      ['Pre-Career Education', 'JS-PCE-008'],
      ['Social Studies', 'JS-SS-009'],
      ['Christian Religious Education', 'JS-CRE-010'],
      ['Business Studies', 'JS-BS-011'],
      ['Agriculture', 'JS-AGR-012'],
      ['Life Skills', 'JS-LS-013'],
      ['Sports And Physical Education', 'JS-SPE-014']
    ];

    subjects.forEach(([name, code]) => {
      db.run(`INSERT OR IGNORE INTO subjects (name, code) VALUES (?, ?)`, [name, code]);
    });

    // Insert default classes
    const currentYear = new Date().getFullYear();
    const defaultClasses = [
      ['PLAY GROUP', '', 0, currentYear],
      ['PP1', '', 1, currentYear],
      ['PP2', '', 2, currentYear],
      ['G1', '', 3, currentYear],
      ['G2', '', 4, currentYear],
      ['G3', '', 5, currentYear],
      ['G4', '', 6, currentYear],
      ['G5', '', 7, currentYear],
      ['G6', '', 8, currentYear],
      ['G7', '', 9, currentYear],
      ['G8', '', 10, currentYear],
      ['G9', '', 11, currentYear]
    ];

    defaultClasses.forEach(([name, section, grade_level, academic_year]) => {
      db.run(
        `INSERT OR IGNORE INTO classes (name, section, grade_level, academic_year) 
         SELECT ?, ?, ?, ? 
         WHERE NOT EXISTS (SELECT 1 FROM classes WHERE name = ? AND academic_year = ?)`,
        [name, section, grade_level, academic_year, name, academic_year]
      );
    });

    // Insert default academic terms
    const defaultTerms = [
      ['Term 1', currentYear, `${currentYear}-01-15`, `${currentYear}-04-15`, 1],
      ['Term 2', currentYear, `${currentYear}-05-01`, `${currentYear}-08-15`, 0],
      ['Term 3', currentYear, `${currentYear}-09-01`, `${currentYear}-12-15`, 0]
    ];

    defaultTerms.forEach(([name, academic_year, start_date, end_date, is_current]) => {
      db.run(
        `INSERT OR IGNORE INTO academic_terms (name, academic_year, start_date, end_date, is_current) 
         SELECT ?, ?, ?, ?, ? 
         WHERE NOT EXISTS (SELECT 1 FROM academic_terms WHERE name = ? AND academic_year = ?)`,
        [name, academic_year, start_date, end_date, is_current, name, academic_year]
      );
    });

    // Set up class curriculum (subjects available for each class level)
    const setupClassCurriculum = () => {
      // Get all classes and subjects
      db.all('SELECT id, name, grade_level FROM classes', [], (err, classes) => {
        if (err) return;
        
        db.all('SELECT id, name, code FROM subjects', [], (subErr, subjects) => {
          if (subErr) return;

          classes.forEach(classItem => {
            const className = classItem.name;
            const gradeLevel = classItem.grade_level;
            
            // Define which subject codes belong to each education level
            let allowedCodePrefixes = [];
            
            if (['PLAY GROUP', 'PP1', 'PP2'].includes(className)) {
              // Pre-Primary: Only PP- codes
              allowedCodePrefixes = ['PP-'];
            } else if (['G1', 'G2', 'G3'].includes(className)) {
              // Lower-Primary: Only LP- codes
              allowedCodePrefixes = ['LP-'];
            } else if (['G4', 'G5', 'G6'].includes(className)) {
              // Upper-Primary: Only UP- codes
              allowedCodePrefixes = ['UP-'];
            } else if (['G7', 'G8', 'G9'].includes(className)) {
              // Junior Secondary: Only JS- codes
              allowedCodePrefixes = ['JS-'];
            }
            
            subjects.forEach(subject => {
              // Check if subject code starts with allowed prefix for this class level
              const isAllowedForThisLevel = allowedCodePrefixes.some(prefix => 
                subject.code.startsWith(prefix)
              );
              
              if (!isAllowedForThisLevel) {
                return; // Skip this subject for this class
              }
              
              let isMandatory = 1;
              
              // Define mandatory vs optional subjects by category
              if (['PLAY GROUP', 'PP1', 'PP2'].includes(className)) {
                // All Pre-Primary subjects are mandatory
                isMandatory = 1;
              } else if (['G1', 'G2', 'G3'].includes(className)) {
                // All Lower-Primary subjects are mandatory
                isMandatory = 1;
              } else if (['G4', 'G5', 'G6'].includes(className)) {
                // Upper-Primary: Religious Education options are optional (choose one)
                if (subject.code === 'UP-IRE-009' || subject.code === 'UP-HRE-010') {
                  isMandatory = 0;
                }
              } else if (['G7', 'G8', 'G9'].includes(className)) {
                // Junior Secondary: Some subjects are optional
                if (subject.code === 'JS-PT-007' || subject.code === 'JS-PCE-008' || subject.code === 'JS-BS-011') {
                  isMandatory = 0;
                }
              }

              db.run(
                `INSERT OR IGNORE INTO class_curriculum (class_id, subject_id, is_mandatory, grade_level) 
                 VALUES (?, ?, ?, ?)`,
                [classItem.id, subject.id, isMandatory, gradeLevel],
                function(currErr) {
                  if (!currErr) {
                    console.log(`✓ Added ${subject.name} (${subject.code}) to ${className} (${isMandatory ? 'Mandatory' : 'Optional'})`);
                  }
                }
              );
            });
          });
        });
      });
    };

    // Set up curriculum immediately to ensure classes and subjects are inserted
    setupClassCurriculum();

    // Create fee structure tables
    db.run(`
      CREATE TABLE IF NOT EXISTS fee_templates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grade_level TEXT NOT NULL,
        term TEXT NOT NULL,
        total_amount REAL NOT NULL,
        tuition_fee REAL NOT NULL,
        exam_fee REAL NOT NULL,
        transport_fee REAL NOT NULL,
        co_curricular_fee REAL NOT NULL,
        activity_fee REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(grade_level, term)
      )
    `, (err) => {
      if (err) {
        console.error('Error creating fee_templates table:', err);
      } else {
        console.log('✓ fee_templates table ready');
        
        // Populate fee templates
        const feeTemplates = [
          // Pre-Primary (PLAY GROUP, PP1, PP2)
          { grade_level: 'PP', term: 'Term 1', total: 17200, tuition: 10000, exam: 2000, transport: 2500, co_curricular: 1700, activity: 1000 },
          { grade_level: 'PP', term: 'Term 2', total: 15400, tuition: 9000, exam: 1800, transport: 2300, co_curricular: 1500, activity: 800 },
          { grade_level: 'PP', term: 'Term 3', total: 10000, tuition: 6000, exam: 1200, transport: 1500, co_curricular: 800, activity: 500 },
          
          // Lower Primary (Grade 1, 2, 3)
          { grade_level: 'LP', term: 'Term 1', total: 19200, tuition: 11500, exam: 2500, transport: 2700, co_curricular: 1700, activity: 800 },
          { grade_level: 'LP', term: 'Term 2', total: 14200, tuition: 8500, exam: 1800, transport: 2000, co_curricular: 1300, activity: 600 },
          { grade_level: 'LP', term: 'Term 3', total: 12200, tuition: 7500, exam: 1500, transport: 1700, co_curricular: 1000, activity: 500 },
          
          // Upper Primary (Grade 4, 5, 6)
          { grade_level: 'UP', term: 'Term 1', total: 19800, tuition: 12000, exam: 2500, transport: 2800, co_curricular: 1700, activity: 800 },
          { grade_level: 'UP', term: 'Term 2', total: 18200, tuition: 11000, exam: 2300, transport: 2600, co_curricular: 1600, activity: 700 },
          { grade_level: 'UP', term: 'Term 3', total: 17000, tuition: 10500, exam: 2100, transport: 2400, co_curricular: 1400, activity: 600 },
          
          // Junior Secondary (Grade 7, 8, 9)
          { grade_level: 'JS', term: 'Term 1', total: 22200, tuition: 13500, exam: 3000, transport: 3000, co_curricular: 1900, activity: 800 },
          { grade_level: 'JS', term: 'Term 2', total: 20000, tuition: 12000, exam: 2700, transport: 2800, co_curricular: 1700, activity: 800 },
          { grade_level: 'JS', term: 'Term 3', total: 14000, tuition: 8500, exam: 1800, transport: 2000, co_curricular: 1200, activity: 500 }
        ];

        const stmt = db.prepare(`
          INSERT OR IGNORE INTO fee_templates 
          (grade_level, term, total_amount, tuition_fee, exam_fee, transport_fee, co_curricular_fee, activity_fee)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        feeTemplates.forEach(template => {
          stmt.run(
            template.grade_level,
            template.term,
            template.total,
            template.tuition,
            template.exam,
            template.transport,
            template.co_curricular,
            template.activity
          );
        });

        stmt.finalize(() => {
          console.log('✓ Fee templates populated');
        });
      }
    });

    db.run(`
      CREATE TABLE IF NOT EXISTS fee_structure_breakdown (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fee_id INTEGER NOT NULL,
        component TEXT NOT NULL,
        amount REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (fee_id) REFERENCES fees(id) ON DELETE CASCADE
      )
    `, (err) => {
      if (err) {
        console.error('Error creating fee_structure_breakdown table:', err);
      } else {
        console.log('✓ fee_structure_breakdown table ready');
      }
    });

    console.log('Database initialized successfully');
    
    // Run e-learning tables migration
    const { createElearningTables } = require('../migrations/add_elearning_tables');
    createElearningTables();
    
    // Run SMS tables migration
    const { createSMSTables } = require('../migrations/add_sms_tables');
    createSMSTables();
  });
};

module.exports = {
  db,
  initialize
};
