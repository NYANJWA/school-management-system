const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== FIXING GRADE LEVELS ===\n');

// Mapping of class names to correct grade levels
const gradeLevelMapping = {
  'PLAY GROUP': 'PP',
  'PP1': 'PP',
  'PP2': 'PP',
  'G1': 'LP',
  'G2': 'LP',
  'G3': 'LP',
  'G4': 'UP',
  'G5': 'UP',
  'G6': 'UP',
  'G7': 'JS',
  'G8': 'JS',
  'G9': 'JS'
};

// Get all classes
db.all('SELECT id, name, grade_level FROM classes', [], (err, rows) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  console.log('Current state:');
  rows.forEach(row => {
    console.log(`  ${row.name}: ${row.grade_level || '(not set)'}`);
  });

  console.log('\nUpdating...\n');

  let updated = 0;
  let errors = 0;
  let total = rows.length;

  rows.forEach((row, index) => {
    const correctGradeLevel = gradeLevelMapping[row.name];
    
    if (!correctGradeLevel) {
      console.log(`⚠️  Unknown class name: ${row.name} - skipping`);
      total--;
      return;
    }

    if (row.grade_level === correctGradeLevel) {
      console.log(`✓ ${row.name} already has correct grade_level: ${correctGradeLevel}`);
      if (index === rows.length - 1) {
        printSummary();
      }
      return;
    }

    db.run(
      'UPDATE classes SET grade_level = ? WHERE id = ?',
      [correctGradeLevel, row.id],
      function(updateErr) {
        if (updateErr) {
          console.error(`✗ Error updating ${row.name}:`, updateErr);
          errors++;
        } else {
          console.log(`✓ Updated ${row.name}: ${row.grade_level} → ${correctGradeLevel}`);
          updated++;
        }

        // Check if this is the last update
        if (updated + errors === total) {
          printSummary();
        }
      }
    );
  });

  function printSummary() {
    console.log('\n=== SUMMARY ===');
    console.log(`Total classes: ${rows.length}`);
    console.log(`Updated: ${updated}`);
    console.log(`Errors: ${errors}`);
    console.log(`Skipped: ${rows.length - total}`);
    
    if (updated > 0) {
      console.log('\n✅ Grade levels fixed successfully!');
      console.log('\nGrade Level Categories:');
      console.log('  PP (Pre-Primary): PLAY GROUP, PP1, PP2');
      console.log('  LP (Lower Primary): G1, G2, G3');
      console.log('  UP (Upper Primary): G4, G5, G6');
      console.log('  JS (Junior Secondary): G7, G8, G9');
      console.log('\n📝 Students can now see their fee structures!');
      console.log('💡 For existing students without fees, you may need to:');
      console.log('   1. Delete and recreate them, OR');
      console.log('   2. Manually generate fees from Admin Dashboard');
    }
    
    db.close();
  }
});
