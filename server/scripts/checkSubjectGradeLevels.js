const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== CHECKING SUBJECT GRADE LEVELS ===\n');

// Check the student's class
db.get(`
  SELECT s.id, s.first_name, s.last_name, s.class_id,
         c.name as class_name, c.grade_level as class_grade_level,
         u.username as admission_number
  FROM students s
  JOIN classes c ON s.class_id = c.id
  JOIN users u ON s.user_id = u.id
  WHERE u.username = 'P100/2225G/23'
`, [], (err, student) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  if (!student) {
    console.log('Student not found!');
    db.close();
    return;
  }

  console.log('STUDENT INFORMATION:');
  console.log(`  Name: ${student.first_name} ${student.last_name}`);
  console.log(`  Admission: ${student.admission_number}`);
  console.log(`  Class: ${student.class_name}`);
  console.log(`  Class Grade Level: ${student.class_grade_level}`);
  console.log('');

  // Check subjects for this grade level
  console.log(`SUBJECTS FOR GRADE LEVEL "${student.class_grade_level}":\n`);

  db.all(`
    SELECT id, code, name, grade_level, is_mandatory
    FROM subjects
    WHERE grade_level = ?
    ORDER BY code
  `, [student.class_grade_level], (subjErr, subjects) => {
    if (subjErr) {
      console.error('Error:', subjErr);
      db.close();
      return;
    }

    if (subjects.length === 0) {
      console.log(`⚠️  NO SUBJECTS FOUND FOR GRADE LEVEL "${student.class_grade_level}"!`);
      console.log('\nThis is the problem! Let me check what grade levels exist in subjects table...\n');

      db.all(`
        SELECT DISTINCT grade_level, COUNT(*) as count
        FROM subjects
        GROUP BY grade_level
        ORDER BY grade_level
      `, [], (levelErr, levels) => {
        if (levelErr) {
          console.error('Error:', levelErr);
          db.close();
          return;
        }

        console.log('GRADE LEVELS IN SUBJECTS TABLE:');
        levels.forEach(level => {
          console.log(`  "${level.grade_level}": ${level.count} subjects`);
        });

        console.log('\n=== PROBLEM IDENTIFIED ===');
        console.log(`Student's class has grade_level: "${student.class_grade_level}"`);
        console.log('But subjects table has different grade_level values!');
        console.log('\nSOLUTION: Need to fix subject grade_level values to match class grade_levels (PP, LP, UP, JS)');

        db.close();
      });
    } else {
      console.log(`Found ${subjects.length} subjects:\n`);
      subjects.forEach(subj => {
        const mandatory = subj.is_mandatory ? 'Mandatory' : 'Optional';
        console.log(`  ${subj.code} - ${subj.name} (${mandatory})`);
      });

      console.log('\n✅ Subjects found correctly!');
      db.close();
    }
  });
});
