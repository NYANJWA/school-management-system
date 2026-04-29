const { db } = require('../config/database');

console.log('Checking fee and student data...\n');

// Check students
db.all(`SELECT id, first_name, last_name, status FROM students`, (err, students) => {
  if (err) {
    console.error('Error fetching students:', err);
    return;
  }
  
  console.log(`📊 STUDENTS: ${students.length} total`);
  students.forEach(s => {
    console.log(`  - ID: ${s.id}, Name: ${s.first_name} ${s.last_name}, Status: ${s.status}`);
  });
  console.log('');

  // Check fees
  db.all(`
    SELECT f.id, f.student_id, f.fee_type, f.amount, f.status, s.first_name, s.last_name, s.status as student_status
    FROM fees f
    LEFT JOIN students s ON f.student_id = s.id
  `, (err, fees) => {
    if (err) {
      console.error('Error fetching fees:', err);
      return;
    }
    
    console.log(`💰 FEES: ${fees.length} total`);
    fees.forEach(f => {
      console.log(`  - Fee ID: ${f.id}, Student: ${f.first_name || 'DELETED'} ${f.last_name || ''}, Amount: $${f.amount}, Student Status: ${f.student_status || 'DELETED'}`);
    });
    console.log('');

    // Check fee summary
    db.get(`
      SELECT 
        SUM(f.amount) as total_fees,
        SUM(COALESCE(fp_sum.total_paid, 0)) as collected,
        SUM(f.amount - COALESCE(fp_sum.total_paid, 0)) as pending
      FROM fees f
      JOIN students s ON f.student_id = s.id
      LEFT JOIN (
        SELECT fee_id, SUM(amount_paid) as total_paid
        FROM fee_payments
        GROUP BY fee_id
      ) fp_sum ON f.id = fp_sum.fee_id
      WHERE s.status != 'deleted'
    `, (err, summary) => {
      if (err) {
        console.error('Error fetching summary:', err);
        return;
      }
      
      console.log('📈 FEE SUMMARY (Active Students Only):');
      console.log(`  Total Fees: $${summary.total_fees || 0}`);
      console.log(`  Collected: $${summary.collected || 0}`);
      console.log(`  Pending: $${summary.pending || 0}`);
      console.log('');

      // Check orphaned fees (fees without students)
      db.all(`
        SELECT f.id, f.student_id, f.amount
        FROM fees f
        LEFT JOIN students s ON f.student_id = s.id
        WHERE s.id IS NULL
      `, (err, orphaned) => {
        if (err) {
          console.error('Error checking orphaned fees:', err);
          return;
        }

        if (orphaned.length > 0) {
          console.log(`⚠️  ORPHANED FEES (no matching student): ${orphaned.length}`);
          orphaned.forEach(f => {
            console.log(`  - Fee ID: ${f.id}, Student ID: ${f.student_id}, Amount: $${f.amount}`);
          });
          console.log('\n❌ These fees should be deleted!\n');
        } else {
          console.log('✅ No orphaned fees found\n');
        }

        db.close();
      });
    });
  });
});
