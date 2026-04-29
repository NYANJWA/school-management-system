const { db } = require('../config/database');

db.all('PRAGMA table_info(subjects)', (err, cols) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Subjects table columns:\n');
    cols.forEach(c => {
      console.log(`  - ${c.name} (${c.type})`);
    });
  }
  db.close();
});
