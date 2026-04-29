const { db } = require('../config/database');

console.log('🧹 Cleaning up students marked as deleted...\n');

// First, find all students with status='deleted'
db.all(`SELECT id, first_name, last_name, user_id FROM students WHERE status = 'deleted'`, (err, deletedStudents) => {
  if (err) {
    console.error('Error finding deleted students:', err);
    db.close();
    return;
  }

  if (deletedStudents.length === 0) {
    console.log('✅ No deleted students found. Database is clean!');
    db.close();
    return;
  }

  console.log(`Found ${deletedStudents.length} students marked as deleted:\n`);
  deletedStudents.forEach(s => {
    console.log(`  - ID: ${s.id}, Name: ${s.first_name} ${s.last_name}, User ID: ${s.user_id}`);
  });
  console.log('\n🗑️  Starting cleanup...\n');

  let processedCount = 0;

  deletedStudents.forEach(student => {
    const studentId = student.id;
    const userId = student.user_id;

    // Delete all related records
    const deletions = [
      { sql: 'DELETE FROM attendance WHERE student_id = ?', name: 'attendance' },
      { sql: 'DELETE FROM grades WHERE student_id = ?', name: 'grades' },
      { sql: 'DELETE FROM fee_payments WHERE fee_id IN (SELECT id FROM fees WHERE student_id = ?)', name: 'fee payments' },
      { sql: 'DELETE FROM fee_structure_breakdown WHERE fee_id IN (SELECT id FROM fees WHERE student_id = ?)', name: 'fee breakdowns' },
      { sql: 'DELETE FROM fees WHERE student_id = ?', name: 'fees' },
      { sql: 'DELETE FROM student_subject_registrations WHERE student_id = ?', name: 'subject registrations' },
      { sql: 'DELETE FROM subject_evaluations WHERE student_id = ?', name: 'subject evaluations' },
      { sql: 'DELETE FROM leave_requests WHERE student_id = ?', name: 'leave requests' },
      { sql: 'DELETE FROM withdrawal_requests WHERE student_id = ?', name: 'withdrawal requests' },
      { sql: 'DELETE FROM assignment_submissions WHERE student_id = ?', name: 'assignment submissions' },
      { sql: 'DELETE FROM student_discipline_actions WHERE student_id = ?', name: 'discipline actions' },
      { sql: 'DELETE FROM student_discipline_appeals WHERE action_id IN (SELECT id FROM student_discipline_actions WHERE student_id = ?)', name: 'discipline appeals' }
    ];

    let deletionCount = 0;

    deletions.forEach((deletion, index) => {
      db.run(deletion.sql, [studentId], function(delErr) {
        if (delErr && !delErr.message.includes('no such table')) {
          console.error(`  ❌ Error deleting ${deletion.name} for ${student.first_name}:`, delErr.message);
        } else if (this.changes > 0) {
          console.log(`  ✓ Deleted ${this.changes} ${deletion.name} for ${student.first_name} ${student.last_name}`);
        }

        deletionCount++;

        if (deletionCount === deletions.length) {
          // Delete student record
          db.run('DELETE FROM students WHERE id = ?', [studentId], function(studentErr) {
            if (studentErr) {
              console.error(`  ❌ Error deleting student record for ${student.first_name}:`, studentErr.message);
            } else {
              console.log(`  ✓ Deleted student record for ${student.first_name} ${student.last_name}`);
            }

            // Delete user account
            if (userId) {
              db.run('DELETE FROM users WHERE id = ?', [userId], function(userErr) {
                if (userErr) {
                  console.error(`  ❌ Error deleting user account for ${student.first_name}:`, userErr.message);
                } else {
                  console.log(`  ✓ Deleted user account for ${student.first_name} ${student.last_name} (admission number freed)`);
                }

                processedCount++;
                if (processedCount === deletedStudents.length) {
                  finishCleanup();
                }
              });
            } else {
              processedCount++;
              if (processedCount === deletedStudents.length) {
                finishCleanup();
              }
            }
          });
        }
      });
    });
  });

  function finishCleanup() {
    console.log('\n✅ Cleanup complete!\n');
    
    // Verify cleanup
    db.get(`
      SELECT 
        COUNT(*) as student_count,
        (SELECT COUNT(*) FROM fees) as fee_count,
        (SELECT SUM(amount) FROM fees) as total_fees
      FROM students
      WHERE status != 'deleted'
    `, (err, result) => {
      if (err) {
        console.error('Error verifying cleanup:', err);
      } else {
        console.log('📊 Current Database Status:');
        console.log(`  Active Students: ${result.student_count}`);
        console.log(`  Fee Records: ${result.fee_count}`);
        console.log(`  Total Fees: $${result.total_fees || 0}`);
      }
      
      db.close();
    });
  }
});
