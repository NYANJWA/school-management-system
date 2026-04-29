const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/school.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create supporting_staff table
  db.run(`
    CREATE TABLE IF NOT EXISTS supporting_staff (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      staff_number VARCHAR(50) UNIQUE NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE,
      phone VARCHAR(20),
      id_number VARCHAR(20) UNIQUE,
      position VARCHAR(100) NOT NULL,
      department VARCHAR(100),
      date_of_birth DATE,
      gender VARCHAR(10),
      address TEXT,
      hire_date DATE NOT NULL,
      salary DECIMAL(10, 2),
      status VARCHAR(20) DEFAULT 'active',
      profile_image VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating supporting_staff table:', err);
    } else {
      console.log('✓ supporting_staff table created successfully');
    }
  });

  console.log('Supporting staff migration completed!');
});

db.close();
