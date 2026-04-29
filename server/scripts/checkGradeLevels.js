const { db } = require('../config/database');

console.log('Checking classes and their grade levels...\n');

// Check all classes
db.all('SELECT id, name, section, grade_level FROM classes', (err, classes) => {
  if (err) {
    console.error('Error:', err);
    return;
  }

  console.log('=== CLASSES ===');
  classes.forEach(cls => {
    const status = cls.grade_level ? '✅' : '❌';
    console.log(`${status} Class: ${cls.name}${cls.section ? ' - ' + cls.section : ''}`);
    console.log(`   Grade Level: ${cls.grade_level || 'NOT SET'}`);
    console.log('');
  });

  // Check fee templates
  db.all('SELECT DISTINCT grade_level FROM fee_templates ORDER BY grade_level', (err, templates) => {
    if (err) {
      console.error('Error:', err);
      return;
    }

    console.log('\n=== FEE TEMPLATES AVAILABLE ===');
    templates.forEach(t => {
      console.log(`✅ ${t.grade_level}`);
    });

    // Check students without fees
    db.all(`
      SELECT s.id, s.first_name, s.last_name, c.name as class_name, c.grade_level,
             COUNT(f.id) as fee_count
      FROM students s
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN fees f ON s.id = f.student_id
      WHERE s.status = 'active'
      GROUP BY s.id
      HAVING fee_count = 0
    `, (err, students) => {
      if (err) {
        console.error('Error:', err);
        db.close();
        return;
      }

      if (students.length > 0) {
        console.log('\n=== STUDENTS WITHOUT FEES ===');
        students.forEach(s => {
          console.log(`❌ ${s.first_name} ${s.last_name}`);
          console.log(`   Class: ${s.class_name || 'NOT ASSIGNED'}`);
          console.log(`   Grade Level: ${s.grade_level || 'NOT SET'}`);
          console.log('');
        });
      } else {
        console.log('\n✅ All active students have fees!');
      }

      db.close();
    });
  });
});
