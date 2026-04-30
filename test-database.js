const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'school.db');
const db = new sqlite3.Database(dbPath);

console.log('=== DATABASE CHECK ===\n');

// Check students
db.get('SELECT COUNT(*) as count FROM students', [], (err, row) => {
  if (err) {
    console.error('Error checking students:', err);
  } else {
    console.log('Total Students:', row.count);
  }
  
  // Get sample student data
  db.all('SELECT id, first_name, last_name, status FROM students LIMIT 5', [], (err, rows) => {
    if (err) {
      console.error('Error getting student details:', err);
    } else {
      console.log('\nStudent Details:');
      rows.forEach(student => {
        console.log(`  - ID: ${student.id}, Name: ${student.first_name} ${student.last_name}, Status: ${student.status || 'NULL'}`);
      });
    }
    
    // Check teachers
    db.get('SELECT COUNT(*) as count FROM teachers', [], (err, row) => {
      if (err) {
        console.error('\nError checking teachers:', err);
      } else {
        console.log('\nTotal Teachers:', row.count);
      }
      
      // Get sample teacher data
      db.all('SELECT id, first_name, last_name, status FROM teachers LIMIT 5', [], (err, rows) => {
        if (err) {
          console.error('Error getting teacher details:', err);
        } else {
          console.log('\nTeacher Details:');
          rows.forEach(teacher => {
            console.log(`  - ID: ${teacher.id}, Name: ${teacher.first_name} ${teacher.last_name}, Status: ${teacher.status || 'NULL'}`);
          });
        }
        
        // Check classes
        db.get('SELECT COUNT(*) as count FROM classes', [], (err, row) => {
          if (err) {
            console.error('\nError checking classes:', err);
          } else {
            console.log('\nTotal Classes:', row.count);
          }
          
          // Test the dashboard query
          console.log('\n=== TESTING DASHBOARD QUERY ===\n');
          db.get(`
            SELECT 
              (SELECT COUNT(*) FROM students WHERE status = 'active' OR status IS NULL) as totalStudents,
              (SELECT COUNT(*) FROM teachers WHERE status = 'active' OR status IS NULL) as totalTeachers,
              (SELECT COUNT(*) FROM classes) as totalClasses
          `, [], (err, row) => {
            if (err) {
              console.error('Error with dashboard query:', err);
            } else {
              console.log('Dashboard Query Results:');
              console.log('  - Total Students:', row.totalStudents);
              console.log('  - Total Teachers:', row.totalTeachers);
              console.log('  - Total Classes:', row.totalClasses);
            }
            
            db.close();
            console.log('\n=== CHECK COMPLETE ===');
          });
        });
      });
    });
  });
});
