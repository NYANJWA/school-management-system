const { db } = require('../config/database');

// Create tables for student discipline system
const createDisciplineTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Student discipline actions table
      db.run(`
        CREATE TABLE IF NOT EXISTS student_discipline_actions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          student_id INTEGER NOT NULL,
          action_type TEXT NOT NULL CHECK(action_type IN ('suspension', 'expulsion')),
          reason TEXT NOT NULL,
          start_date DATE NOT NULL,
          end_date DATE,
          supporting_document TEXT,
          issued_by INTEGER NOT NULL,
          issued_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          status TEXT DEFAULT 'active' CHECK(status IN ('active', 'revoked', 'completed')),
          revoked_by INTEGER,
          revoked_date DATETIME,
          revoke_reason TEXT,
          FOREIGN KEY (student_id) REFERENCES students(id),
          FOREIGN KEY (issued_by) REFERENCES users(id),
          FOREIGN KEY (revoked_by) REFERENCES users(id)
        )
      `, (err) => {
        if (err) console.error('Error creating student_discipline_actions:', err);
        else console.log('✓ Created student_discipline_actions table');
      });

      // Student appeals table
      db.run(`
        CREATE TABLE IF NOT EXISTS student_discipline_appeals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          discipline_action_id INTEGER NOT NULL,
          student_id INTEGER NOT NULL,
          appeal_message TEXT NOT NULL,
          appeal_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
          reviewed_by INTEGER,
          review_date DATETIME,
          review_notes TEXT,
          FOREIGN KEY (discipline_action_id) REFERENCES student_discipline_actions(id),
          FOREIGN KEY (student_id) REFERENCES students(id),
          FOREIGN KEY (reviewed_by) REFERENCES users(id)
        )
      `, (err) => {
        if (err) console.error('Error creating student_discipline_appeals:', err);
        else console.log('✓ Created student_discipline_appeals table');
        resolve();
      });
    });
  });
};

// Run migration
createDisciplineTables()
  .then(() => {
    console.log('\n✅ Discipline system tables created successfully!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n❌ Error creating tables:', err);
    process.exit(1);
  });
