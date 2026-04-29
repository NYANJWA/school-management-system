const { db } = require('../config/database');

// Add teacher_id column to grades table
db.run(`
  ALTER TABLE grades ADD COLUMN teacher_id INTEGER REFERENCES teachers(id)
`, (err) => {
  if (err) {
    if (err.message.includes('duplicate column name')) {
      console.log('Column teacher_id already exists in grades table');
    } else {
      console.error('Error adding teacher_id column to grades:', err);
    }
  } else {
    console.log('Successfully added teacher_id column to grades table');
  }
  
  // Close the database connection
  db.close();
});
