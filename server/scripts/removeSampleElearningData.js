const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

console.log('Removing sample e-learning data...');

db.serialize(() => {
  // Delete sample assignments
  db.run(`DELETE FROM assignments WHERE title LIKE '%Assignment 1%' OR title LIKE '%sample%'`, (err) => {
    if (err) {
      console.error('Error deleting sample assignments:', err);
    } else {
      console.log('✓ Sample assignments removed');
    }
  });

  // Delete sample CATs
  db.run(`DELETE FROM cats WHERE title LIKE '%CAT 1%' OR title LIKE '%sample%'`, (err) => {
    if (err) {
      console.error('Error deleting sample CATs:', err);
    } else {
      console.log('✓ Sample CATs removed');
    }
  });

  // Delete sample notes
  db.run(`DELETE FROM notes WHERE title LIKE '%Introduction%' OR title LIKE '%sample%'`, (err) => {
    if (err) {
      console.error('Error deleting sample notes:', err);
    } else {
      console.log('✓ Sample notes removed');
    }
  });

  // Delete any assignment submissions
  db.run(`DELETE FROM assignment_submissions`, (err) => {
    if (err) {
      console.error('Error deleting assignment submissions:', err);
    } else {
      console.log('✓ Assignment submissions cleared');
    }
  });
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err);
  } else {
    console.log('\n✓ All sample e-learning data removed successfully!');
    console.log('Database connection closed.');
  }
});
