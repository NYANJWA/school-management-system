const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== CHECKING STUDENT FEES ===\n');

// Get all active students with their class info
db.all(`
  SELECT 
    s.id,
    s.first_name,
    s.last_name,
    s.roll_number,
    c.name as class_name,
    c.grade_level,
    u.username as admission_number,
    (SELECT COUNT(*) FROM fees WHERE student_id = s.id) as fee_count
  FROM students s
  LEFT JOIN classes c ON s.class_id = c.id
  LEFT JOIN users u ON s.user_id = u.id
  WHERE s.status = 'active'
  ORDER BY c.grade_level, s.first_name
`, [], (err, students) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  if (students.length === 0) {
    console.log('No active students found in database.');
    db.close();
    return;
  }

  console.log('ID | Name                    | Admission No. | Class      | Grade | Fees');
  console.log('---|-------------------------|---------------|------------|-------|------');
  
  let studentsWithFees = 0;
  let studentsWithoutFees = 0;

  students.forEach(student => {
    const name = `${student.first_name} ${student.last_name}`.padEnd(23);
    const admNo = (student.admission_number || 'N/A').padEnd(13);
    const className = (student.class_name || 'N/A').padEnd(10);
    const gradeLevel = (student.grade_level || 'N/A').padEnd(5);
    const feeStatus = student.fee_count > 0 ? `✓ (${student.fee_count})` : '✗ NONE';
    
    console.log(`${student.id.toString().padEnd(2)} | ${name} | ${admNo} | ${className} | ${gradeLevel} | ${feeStatus}`);
    
    if (student.fee_count > 0) {
      studentsWithFees++;
    } else {
      studentsWithoutFees++;
    }
  });

  console.log('\n=== SUMMARY ===');
  console.log(`Total active students: ${students.length}`);
  console.log(`Students WITH fees: ${studentsWithFees}`);
  console.log(`Students WITHOUT fees: ${studentsWithoutFees}`);

  if (studentsWithoutFees > 0) {
    console.log('\n⚠️  WARNING: Some students do not have fees generated!');
    console.log('\nOptions to fix:');
    console.log('1. Create a bulk fee generation script');
    console.log('2. Delete and recreate these students (fees will auto-generate)');
    console.log('3. Manually generate fees from admin dashboard');
  } else {
    console.log('\n✅ All students have fees generated!');
  }

  db.close();
});
