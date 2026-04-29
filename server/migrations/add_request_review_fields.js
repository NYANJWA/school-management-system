const { db } = require('../config/database');

// Add reviewed_by and reviewed_at fields to request tables
const addReviewFields = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Add columns to leave_requests table
      db.run(`
        ALTER TABLE leave_requests ADD COLUMN reviewed_by INTEGER
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding reviewed_by to leave_requests:', err);
        } else {
          console.log('✓ Added reviewed_by to leave_requests');
        }
      });

      db.run(`
        ALTER TABLE leave_requests ADD COLUMN reviewed_at DATETIME
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding reviewed_at to leave_requests:', err);
        } else {
          console.log('✓ Added reviewed_at to leave_requests');
        }
      });

      // Rename admin_remarks to admin_notes for consistency
      db.run(`
        ALTER TABLE leave_requests ADD COLUMN admin_notes TEXT
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding admin_notes to leave_requests:', err);
        } else {
          console.log('✓ Added admin_notes to leave_requests');
        }
      });

      // Add columns to withdrawal_requests table
      db.run(`
        ALTER TABLE withdrawal_requests ADD COLUMN reviewed_by INTEGER
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding reviewed_by to withdrawal_requests:', err);
        } else {
          console.log('✓ Added reviewed_by to withdrawal_requests');
        }
      });

      db.run(`
        ALTER TABLE withdrawal_requests ADD COLUMN reviewed_at DATETIME
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding reviewed_at to withdrawal_requests:', err);
        } else {
          console.log('✓ Added reviewed_at to withdrawal_requests');
        }
      });

      db.run(`
        ALTER TABLE withdrawal_requests ADD COLUMN admin_notes TEXT
      `, (err) => {
        if (err && !err.message.includes('duplicate column')) {
          console.error('Error adding admin_notes to withdrawal_requests:', err);
        } else {
          console.log('✓ Added admin_notes to withdrawal_requests');
        }
        resolve();
      });
    });
  });
};

// Run migration
addReviewFields()
  .then(() => {
    console.log('\n✅ Request review fields added successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  });
