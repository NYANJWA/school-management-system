const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== REMOVING DUPLICATE SUBJECTS FROM CLASS_CURRICULUM ===\n');

// Step 1: Check for duplicates
console.log('Step 1: Checking for duplicates...\n');

db.all(`
  SELECT class_id, subject_id, COUNT(*) as count, GROUP_CONCAT(id) as ids
  FROM class_curriculum
  GROUP BY class_id, subject_id
  HAVING COUNT(*) > 1
`, [], (err, duplicates) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  if (duplicates.length === 0) {
    console.log('✅ No duplicates found in class_curriculum table!');
    db.close();
    return;
  }

  console.log(`Found ${duplicates.length} duplicate combinations:\n`);
  
  let totalDuplicates = 0;
  duplicates.forEach(dup => {
    const ids = dup.ids.split(',');
    totalDuplicates += (ids.length - 1);
    console.log(`  Class ${dup.class_id}, Subject ${dup.subject_id}: ${dup.count} entries (IDs: ${dup.ids})`);
  });

  console.log(`\nTotal duplicate records to remove: ${totalDuplicates}\n`);
  console.log('Step 2: Removing duplicates (keeping the first entry of each)...\n');

  let processed = 0;
  let removed = 0;

  duplicates.forEach((dup, index) => {
    const ids = dup.ids.split(',');
    const keepId = ids[0]; // Keep the first one
    const removeIds = ids.slice(1); // Remove the rest

    removeIds.forEach(removeId => {
      db.run(
        'DELETE FROM class_curriculum WHERE id = ?',
        [removeId],
        function(deleteErr) {
          if (deleteErr) {
            console.error(`✗ Error removing ID ${removeId}:`, deleteErr);
          } else {
            console.log(`✓ Removed duplicate ID ${removeId} (kept ID ${keepId})`);
            removed++;
          }

          processed++;

          if (processed === totalDuplicates) {
            finishCleanup();
          }
        }
      );
    });
  });

  function finishCleanup() {
    console.log('\n=== CLEANUP SUMMARY ===');
    console.log(`Total duplicates found: ${totalDuplicates}`);
    console.log(`Successfully removed: ${removed}`);
    console.log(`Failed: ${totalDuplicates - removed}`);

    if (removed > 0) {
      console.log('\n✅ Duplicate removal completed!');
      console.log('\nVerifying results...\n');

      // Verify no duplicates remain
      db.all(`
        SELECT class_id, subject_id, COUNT(*) as count
        FROM class_curriculum
        GROUP BY class_id, subject_id
        HAVING COUNT(*) > 1
      `, [], (verifyErr, remaining) => {
        if (verifyErr) {
          console.error('Error verifying:', verifyErr);
        } else if (remaining.length === 0) {
          console.log('✅ VERIFICATION PASSED: No duplicates remain!');
        } else {
          console.log(`⚠️  WARNING: ${remaining.length} duplicates still exist!`);
        }

        // Show final count
        db.get('SELECT COUNT(*) as total FROM class_curriculum', [], (countErr, result) => {
          if (!countErr) {
            console.log(`\nFinal record count: ${result.total}`);
          }
          db.close();
        });
      });
    } else {
      db.close();
    }
  }
});
