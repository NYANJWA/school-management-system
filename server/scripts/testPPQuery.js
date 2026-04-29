const { db } = require('../config/database');

// Simulate the query for PLAY GROUP class
console.log('Testing query for PLAY GROUP (PP grade level)...\n');

// First get class info
db.get('SELECT id, name, grade_level FROM classes WHERE name = "PLAY GROUP"', (err, classInfo) => {
  if (err || !classInfo) {
    console.error('Error or class not found:', err);
    db.close();
    return;
  }

  console.log(`Class: ${classInfo.name}, Grade Level: ${classInfo.grade_level}\n`);

  const classId = classInfo.id;
  const gradeLevel = classInfo.grade_level;

  // Run the exact query from teacherSubjects.js
  const query = `
    SELECT 
      s.id as subject_id,
      s.name as subject_name,
      s.code as subject_code,
      ? as class_id,
      COALESCE(s.lessons_per_week, 3) as periods_per_week,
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
      console.error('Error:', err);
      db.close();
      return;
    }

    console.log(`✅ Query returned ${rows.length} subjects:\n`);
    rows.forEach((r, index) => {
      console.log(`${index + 1}. ${r.subject_code} - ${r.subject_name} (${r.periods_per_week} periods/week)`);
    });

    // Check for duplicates
    const codes = rows.map(r => r.subject_code);
    const uniqueCodes = [...new Set(codes)];
    
    if (codes.length !== uniqueCodes.length) {
      console.log('\n❌ DUPLICATES FOUND!');
      const duplicates = codes.filter((code, index) => codes.indexOf(code) !== index);
      console.log('Duplicate codes:', duplicates);
    } else {
      console.log('\n✅ No duplicates - all subjects are unique!');
    }

    db.close();
  });
});
