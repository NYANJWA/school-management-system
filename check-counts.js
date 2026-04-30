const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('Checking database counts...\n');

db.get(`
  SELECT 
    (SELECT COUNT(*) FROM students WHERE status = 'active' OR status IS NULL) as totalStudents,
    (SELECT COUNT(*) FROM teachers WHERE status = 'active' OR status IS NULL) as totalTeachers,
    (SELECT COUNT(*) FROM supporting_staff WHERE status = 'active' OR status IS NULL) as totalSupportStaff,
    (SELECT COUNT(*) FROM classes) as totalClasses
`, (err, row) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('=== DATABASE COUNTS ===');
    console.log(`Total Students: ${row.totalStudents}`);
    console.log(`Total Teachers: ${row.totalTeachers}`);
    console.log(`Total Support Staff: ${row.totalSupportStaff}`);
    console.log(`Total Classes: ${row.totalClasses}`);
    console.log('=======================\n');
  }
  db.close();
});
