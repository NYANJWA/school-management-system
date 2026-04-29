const { db } = require('../config/database');

console.log('Checking for duplicate subjects...\n');

db.all(`
  SELECT code, name, grade_level, COUNT(*) as count 
  FROM subjects 
  GROUP BY code, name, grade_level 
  HAVING count > 1
`, (err, duplicates) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  if (duplicates.length > 0) {
    console.log(`❌ Found ${duplicates.length} duplicate subjects:\n`);
    duplicates.forEach(d => {
      console.log(`  - ${d.code} ${d.name} (${d.grade_level}): ${d.count} copies`);
    });
  } else {
    console.log('✅ No duplicate subjects found');
  }

  // Show all JS subjects
  db.all('SELECT id, code, name, grade_level FROM subjects WHERE grade_level = "JS" ORDER BY code', (err, subjects) => {
    if (err) {
      console.error('Error:', err);
    } else {
      console.log(`\n📚 All JS subjects (${subjects.length} total):\n`);
      subjects.forEach(s => {
        console.log(`  ${s.id}: ${s.code} - ${s.name}`);
      });
    }
    db.close();
  });
});
