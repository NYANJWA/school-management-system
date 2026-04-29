const { db } = require('../config/database');

// Add admission_term_id to students table
const addAdmissionTerm = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Add admission_term_id column
      db.run(`
        ALTER TABLE students ADD COLUMN admission_term_id INTEGER
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding admission_term_id to students:', err);
          reject(err);
        } else {
          console.log('✓ Added admission_term_id to students table');
          
          // Set existing students to current term if available
          db.get('SELECT id FROM academic_terms WHERE is_current = 1', [], (termErr, currentTerm) => {
            if (!termErr && currentTerm) {
              db.run(
                'UPDATE students SET admission_term_id = ? WHERE admission_term_id IS NULL',
                [currentTerm.id],
                (updateErr) => {
                  if (updateErr) {
                    console.error('Error updating existing students:', updateErr);
                  } else {
                    console.log('✓ Updated existing students with current term');
                  }
                  resolve();
                }
              );
            } else {
              console.log('⚠ No current term found. Existing students will need term assignment.');
              resolve();
            }
          });
        }
      });
    });
  });
};

// Run migration
addAdmissionTerm()
  .then(() => {
    console.log('\n✅ Admission term field added successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  });
