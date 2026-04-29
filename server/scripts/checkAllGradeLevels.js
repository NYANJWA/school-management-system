const { db } = require('../config/database');

console.log('Checking subjects by grade level...\n');

db.all('SELECT grade_level, COUNT(*) as count FROM subjects GROUP BY grade_level ORDER BY grade_level', (err, rows) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  console.log('📚 Subjects by Grade Level:\n');
  rows.forEach(r => {
    console.log(`  ${r.grade_level}: ${r.count} subjects`);
  });
  
  console.log('\n✅ Summary:');
  console.log(`  PP (PLAY GROUP, PP1, PP2): ${rows.find(r => r.grade_level === 'PP')?.count || 0} subjects`);
  console.log(`  LP (G1, G2, G3): ${rows.find(r => r.grade_level === 'LP')?.count || 0} subjects`);
  console.log(`  UP (G4, G5, G6): ${rows.find(r => r.grade_level === 'UP')?.count || 0} subjects`);
  console.log(`  JS (G7, G8, G9): ${rows.find(r => r.grade_level === 'JS')?.count || 0} subjects`);
  
  db.close();
});
