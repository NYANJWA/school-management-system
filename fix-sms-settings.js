const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('=== FIXING SMS SETTINGS ===\n');

const dbPath = path.join(__dirname, 'database/school.db');
const db = new sqlite3.Database(dbPath);

// Update SMS settings with correct values
db.run(`
  UPDATE sms_settings 
  SET 
    api_key = ?,
    username = ?,
    sender_id = ?,
    enabled = 1,
    test_mode = 1,
    daily_limit = 1000,
    updated_at = CURRENT_TIMESTAMP
  WHERE id = 1
`, [
  'atsk_6fa0d65aede22cce5e251898fb2f706d6f07f367ff6c02655cf480eddd2f836d33d107de',
  'sandbox',
  null  // For sandbox, sender ID should be null or empty
], (err) => {
  if (err) {
    console.error('✗ Error updating settings:', err.message);
    db.close();
    process.exit(1);
  }
  
  console.log('✓ SMS settings updated successfully');
  
  // Verify the update
  db.get('SELECT * FROM sms_settings WHERE id = 1', (err, row) => {
    if (err) {
      console.error('✗ Error reading settings:', err.message);
    } else {
      console.log('\n✓ Current Settings:');
      console.log('   Enabled:', row.enabled ? 'YES' : 'NO');
      console.log('   Username:', row.username);
      console.log('   Sender ID:', row.sender_id || '(none - using default)');
      console.log('   Test Mode:', row.test_mode ? 'YES' : 'NO');
      console.log('   Daily Limit:', row.daily_limit);
      console.log('\n=== SETTINGS FIXED ===');
    }
    
    db.close();
  });
});
