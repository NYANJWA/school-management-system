const { db } = require('../config/database');

// Test for PP1 class
console.log('Testing query for PP1...\n');

db.get('SELECT id, name, grade_level FROM classes WHERE name = "PP1"', (err, classInfo) => {
  if (err || !classInfo) {
    console.error('Error or class not found:', err);
    db.close();
    return;
  }

  console.log(`Class: ${classInfo.name}, Grade Level: ${classInfo.grade_level}\n`);

  const classId = classInfo.id;
  const gradeLevel = classInfo.grade_level;

  const query = `
    SELECT 
      s.id as subject_id,
      s.name as subject_name,
      s.code as subject_code,
      ? as class_id,
      3 as periods_per_week,
      (SELECT t.teacher_id 
       FROM timetable t 
       WHERE t.class_id = ? AND t.subject_id = s.id 
       LIMIT 1) as teacher_id,
      (SELECT teach.first_name || ' ' || teach.last_name
       FROM timetable t
       JOIN teachers teach ON t.teacher_id = teach.id
       WHERE t.class_id = ? AND t.subject_id = s.id
       LIMIT 1) as teacher_name
    FROM subjects s
    WHERE s.grade_level = ? AND s.is_mandatory = 1
    ORDER BY s.code, s.name
  `;

  db.all(query, [classId, classId, classId, gradeLevel], (err, rows) => {
    if (err) {
      console.error('❌ Error:', err);
      db.close();
      return;
    }

    console.log(`✅ Query returned ${rows.length} subjects:\n`);
    if (rows.length === 0) {
      console.log('❌ NO SUBJECTS RETURNED!');
      console.log(`\nChecking if PP subjects exist with grade_level = "${gradeLevel}"...`);
      
      db.all('SELECT id, code, name, grade_level FROM subjects WHERE grade_level = ?', [gradeLevel], (err, check) => {
        if (err) {
          console.error('Error:', err);
        } else {
          console.log(`Found ${check.length} subjects with grade_level = "${gradeLevel}"`);
          check.forEach(s => console.log(`  - ${s.code}: ${s.name}`));
        }
        db.close();
      });
    } else {
      rows.forEach((r, index) => {
        console.log(`${index + 1}. ${r.subject_code} - ${r.subject_name} (${r.periods_per_week} periods/week)`);
      });
      db.close();
    }
  });
});
