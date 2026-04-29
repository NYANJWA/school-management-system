const { db } = require('../config/database');

// Create fee structure tables and populate with data
db.serialize(() => {
  // Create fee_structure_breakdown table (stores the breakdown of fees by component)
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
      console.log('✓ fee_structure_breakdown table created');
    }
  });

  // Create fee_templates table (stores standard fee structures by grade level and term)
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
      console.log('✓ fee_templates table created');
      
      // Populate fee templates with the provided structure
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
        INSERT OR REPLACE INTO fee_templates 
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
          template.activity,
          (err) => {
            if (err) {
              console.error(`Error inserting template for ${template.grade_level} ${template.term}:`, err);
            }
          }
        );
      });

      stmt.finalize(() => {
        console.log('✓ Fee templates populated successfully');
        console.log('✓ Fee structure system ready');
        db.close();
      });
    }
  });
});
