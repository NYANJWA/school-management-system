const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('\n=== CHECKING SUBJECTS TABLE STRUCTURE ===\n');

db.all("PRAGMA table_info(subjects)", [], (err, columns) => {
  if (err) {
    console.error('Error:', err);
    db.close();
    return;
  }

  console.log('SUBJECTS TABLE COLUMNS:');
  columns.forEach(col => {
    console.log(`  ${col.name} (${col.type})`);
  });

  console.log('\n=== SAMPLE SUBJECTS ===\n');

  db.all('SELECT * FROM subjects LIMIT 5', [], (subjErr, subjects) => {
    if (subjErr) {
      console.error('Error:', subjErr);
      db.close();
      return;
    }

    subjects.forEach(subj => {
      console.log(`ID: ${subj.id}`);
      console.log(`Code: ${subj.code}`);
      console.log(`Name: ${subj.name}`);
      console.log(`Mandatory: ${subj.is_mandatory}`);
      console.log('---');
    });

    console.log('\n=== ANALYSIS ===');
    console.log('The subjects table does NOT have a grade_level column!');
    console.log('Subject codes have grade level prefix (PP-, LP-, UP-, JS-)');
    console.log('We need to either:');
    console.log('  1. Add grade_level column to subjects table, OR');
    console.log('  2. Extract grade level from subject code');

    db.close();
  });
});
