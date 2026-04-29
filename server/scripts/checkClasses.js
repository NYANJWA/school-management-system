const { db } = require('../config/database');

console.log('Checking classes in database...\n');

db.all('SELECT * FROM classes ORDER BY grade_level, name', (err, classes) => {
  if (err) {
    console.error('Error fetching classes:', err);
    db.close();
    return;
  }

  console.log(`📚 CLASSES: ${classes.length} total\n`);
  
  if (classes.length === 0) {
    console.log('❌ No classes found in database!');
    db.close();
    return;
  }

  classes.forEach(c => {
    console.log(`  - ID: ${c.id}, Name: ${c.name}, Section: ${c.section || 'N/A'}, Grade Level: ${c.grade_level}`);
  });

  console.log('\n📊 Testing class distribution query...\n');

  db.all(
    `SELECT 
      c.name || ' ' || COALESCE(c.section, '') as class_name,
      COUNT(s.id) as student_count
     FROM classes c
     LEFT JOIN students s ON c.id = s.class_id AND s.status = 'active'
     GROUP BY c.id
     ORDER BY c.grade_level, c.name`,
    (err, distribution) => {
      if (err) {
        console.error('Error fetching distribution:', err);
        db.close();
        return;
      }

      console.log(`📊 CLASS DISTRIBUTION: ${distribution.length} results\n`);
      
      distribution.forEach(d => {
        console.log(`  - ${d.class_name}: ${d.student_count} students`);
      });

      db.close();
    }
  );
});
