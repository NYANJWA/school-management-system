const { db } = require('../config/database');

console.log('Checking PP (Pre-Primary) subjects...\n');

db.all('SELECT id, code, name, grade_level, is_mandatory FROM subjects WHERE grade_level = "PP" ORDER BY code', (err, subjects) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  console.log(`📚 PP (Pre-Primary) subjects: ${subjects.length} total\n`);
  
  if (subjects.length === 0) {
    console.log('❌ NO PP SUBJECTS FOUND!\n');
    console.log('Checking what grade levels exist in subjects table...\n');
    
    db.all('SELECT DISTINCT grade_level, COUNT(*) as count FROM subjects GROUP BY grade_level', (err, levels) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('Available grade levels:');
        levels.forEach(l => {
          console.log(`  - ${l.grade_level}: ${l.count} subjects`);
        });
      }
      db.close();
    });
  } else {
    subjects.forEach(s => {
      console.log(`  ${s.id}: ${s.code} - ${s.name} (Mandatory: ${s.is_mandatory})`);
    });
    db.close();
  }
});
