const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== GENERATING MISSING FEES ===\n');

const currentYear = new Date().getFullYear();
const academicYear = `${currentYear}/${currentYear + 1}`;

// Get all active students without fees
db.all(`
  SELECT 
    s.id,
    s.first_name,
    s.last_name,
    c.name as class_name,
    c.grade_level
  FROM students s
  LEFT JOIN classes c ON s.class_id = c.id
  WHERE s.status = 'active'
    AND s.id NOT IN (SELECT DISTINCT student_id FROM fees)
  ORDER BY c.grade_level, s.first_name
`, [], (err, students) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  if (students.length === 0) {
    console.log('✅ All students already have fees generated!');
    db.close();
    return;
  }

  console.log(`Found ${students.length} student(s) without fees:\n`);
  students.forEach(s => {
    console.log(`  - ${s.first_name} ${s.last_name} (${s.class_name}, Grade Level: ${s.grade_level})`);
  });

  console.log('\nGenerating fees...\n');

  let processed = 0;
  let successful = 0;
  let failed = 0;

  students.forEach(student => {
    if (!student.grade_level) {
      console.log(`✗ ${student.first_name} ${student.last_name}: No grade level set for class`);
      processed++;
      failed++;
      checkComplete();
      return;
    }

    // Get fee templates for this grade level
    db.all(
      'SELECT * FROM fee_templates WHERE grade_level = ? ORDER BY term',
      [student.grade_level],
      (templateErr, templates) => {
        if (templateErr || !templates || templates.length === 0) {
          console.log(`✗ ${student.first_name} ${student.last_name}: No fee templates for ${student.grade_level}`);
          processed++;
          failed++;
          checkComplete();
          return;
        }

        let feesCreated = 0;
        let templateErrors = 0;

        templates.forEach((template, index) => {
          // Create main fee record
          db.run(
            `INSERT INTO fees (student_id, fee_type, amount, due_date, status, academic_year)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [student.id, template.term, template.total_amount, null, 'pending', academicYear],
            function(feeErr) {
              if (feeErr) {
                console.error(`  Error creating ${template.term} for ${student.first_name}:`, feeErr.message);
                templateErrors++;
              } else {
                const feeId = this.lastID;
                feesCreated++;

                // Create breakdown records
                const breakdowns = [
                  { component: 'Tuition Fee', amount: template.tuition_fee },
                  { component: 'Exam Fee', amount: template.exam_fee },
                  { component: 'Transport Fee', amount: template.transport_fee },
                  { component: 'Co-Curricular Fee', amount: template.co_curricular_fee },
                  { component: 'Activity Fee', amount: template.activity_fee }
                ];

                const stmt = db.prepare(
                  'INSERT INTO fee_structure_breakdown (fee_id, component, amount) VALUES (?, ?, ?)'
                );

                breakdowns.forEach(breakdown => {
                  stmt.run(feeId, breakdown.component, breakdown.amount);
                });

                stmt.finalize();
              }

              // Check if all templates processed for this student
              if (index === templates.length - 1) {
                setTimeout(() => {
                  if (templateErrors > 0) {
                    console.log(`⚠️  ${student.first_name} ${student.last_name}: ${feesCreated}/${templates.length} fees created`);
                    failed++;
                  } else {
                    console.log(`✓ ${student.first_name} ${student.last_name}: ${feesCreated} fees created (${student.grade_level})`);
                    successful++;
                  }
                  processed++;
                  checkComplete();
                }, 50);
              }
            }
          );
        });
      }
    );
  });

  function checkComplete() {
    if (processed === students.length) {
      console.log('\n=== SUMMARY ===');
      console.log(`Total students processed: ${students.length}`);
      console.log(`Successful: ${successful}`);
      console.log(`Failed: ${failed}`);
      
      if (successful > 0) {
        console.log('\n✅ Fee generation completed!');
        console.log(`📝 Academic Year: ${academicYear}`);
        console.log('💡 Students can now view their fee structures in the portal');
      }
      
      db.close();
    }
  }
});
