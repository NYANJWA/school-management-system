const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== ADDING GRADE_LEVEL AND IS_MANDATORY TO SUBJECTS TABLE ===\n');

// Step 1: Add columns
console.log('Step 1: Adding columns...\n');

db.run('ALTER TABLE subjects ADD COLUMN grade_level TEXT', (err1) => {
  if (err1 && !err1.message.includes('duplicate column')) {
    console.error('Error adding grade_level:', err1);
    db.close();
    return;
  }
  
  if (err1) {
    console.log('  grade_level column already exists');
  } else {
    console.log('✓ Added grade_level column');
  }

  db.run('ALTER TABLE subjects ADD COLUMN is_mandatory INTEGER DEFAULT 1', (err2) => {
    if (err2 && !err2.message.includes('duplicate column')) {
      console.error('Error adding is_mandatory:', err2);
      db.close();
      return;
    }

    if (err2) {
      console.log('  is_mandatory column already exists');
    } else {
      console.log('✓ Added is_mandatory column');
    }

    console.log('\nStep 2: Populating grade_level from subject codes...\n');

    // Step 2: Update grade_level based on code prefix
    const updates = [
      { prefix: 'PP-', level: 'PP', name: 'Pre-Primary' },
      { prefix: 'LP-', level: 'LP', name: 'Lower Primary' },
      { prefix: 'UP-', level: 'UP', name: 'Upper Primary' },
      { prefix: 'JS-', level: 'JS', name: 'Junior Secondary' }
    ];

    let completed = 0;
    let totalUpdated = 0;

    updates.forEach(update => {
      db.run(
        `UPDATE subjects SET grade_level = ? WHERE code LIKE ?`,
        [update.level, update.prefix + '%'],
        function(updateErr) {
          if (updateErr) {
            console.error(`✗ Error updating ${update.name}:`, updateErr);
          } else {
            console.log(`✓ Updated ${this.changes} subjects for ${update.name} (${update.level})`);
            totalUpdated += this.changes;
          }

          completed++;

          if (completed === updates.length) {
            console.log('\nStep 3: Setting mandatory status...\n');

            // Step 3: Set all subjects as mandatory by default (already done with DEFAULT 1)
            // But let's explicitly set optional subjects
            const optionalSubjects = ['HRE', 'IRE']; // Religious education options

            db.run(
              `UPDATE subjects SET is_mandatory = 0 
               WHERE code LIKE '%HRE%' OR code LIKE '%IRE%'`,
              function(mandErr) {
                if (mandErr) {
                  console.error('Error setting optional subjects:', mandErr);
                } else {
                  console.log(`✓ Set ${this.changes} subjects as optional (HRE, IRE)`);
                }

                console.log('\nStep 4: Verifying results...\n');

                // Step 4: Verify
                db.all(`
                  SELECT grade_level, COUNT(*) as count
                  FROM subjects
                  WHERE grade_level IS NOT NULL
                  GROUP BY grade_level
                  ORDER BY grade_level
                `, [], (verifyErr, results) => {
                  if (verifyErr) {
                    console.error('Error verifying:', verifyErr);
                    db.close();
                    return;
                  }

                  console.log('SUBJECTS BY GRADE LEVEL:');
                  results.forEach(row => {
                    console.log(`  ${row.grade_level}: ${row.count} subjects`);
                  });

                  // Check for subjects without grade_level
                  db.get(`
                    SELECT COUNT(*) as count
                    FROM subjects
                    WHERE grade_level IS NULL
                  `, [], (nullErr, nullResult) => {
                    if (nullErr) {
                      console.error('Error checking nulls:', nullErr);
                    } else if (nullResult.count > 0) {
                      console.log(`\n⚠️  WARNING: ${nullResult.count} subjects have no grade_level!`);
                      
                      db.all(`
                        SELECT id, code, name
                        FROM subjects
                        WHERE grade_level IS NULL
                        LIMIT 10
                      `, [], (listErr, nullSubjects) => {
                        if (!listErr) {
                          console.log('\nSubjects without grade_level:');
                          nullSubjects.forEach(s => {
                            console.log(`  ${s.code} - ${s.name}`);
                          });
                        }
                        finishUp();
                      });
                    } else {
                      console.log('\n✅ All subjects have grade_level assigned!');
                      finishUp();
                    }
                  });
                });
              }
            );
          }
        }
      );
    });

    function finishUp() {
      console.log('\n=== SUMMARY ===');
      console.log(`✅ Columns added: grade_level, is_mandatory`);
      console.log(`✅ Total subjects updated: ${totalUpdated}`);
      console.log('✅ Grade levels populated from subject codes');
      console.log('✅ Mandatory status set (CRE mandatory, HRE/IRE optional)');
      console.log('\n🎯 Students will now see only subjects for their grade level!');
      db.close();
    }
  });
});
