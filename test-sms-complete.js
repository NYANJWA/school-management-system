const AfricasTalking = require('africastalking');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

console.log('=== SMS SYSTEM COMPLETE TEST ===\n');

// Your credentials
const credentials = {
  username: 'sandbox',
  apiKey: 'atsk_6fa0d65aede22cce5e251898fb2f706d6f07f367ff6c02655cf480eddd2f836d33d107de'
};

// Test phone numbers
const testPhones = ['+254797916411', '+254116781059', '+254740594176'];

console.log('1. Testing Africa\'s Talking Connection...');
console.log('   Username:', credentials.username);
console.log('   API Key:', credentials.apiKey.substring(0, 20) + '...');
console.log('   Test Phones:', testPhones.join(', '));
console.log('');

// Initialize Africa's Talking
let africastalking;
try {
  africastalking = AfricasTalking({
    apiKey: credentials.apiKey,
    username: credentials.username
  });
  console.log('✓ Africa\'s Talking client initialized\n');
} catch (error) {
  console.error('✗ Failed to initialize Africa\'s Talking:', error.message);
  process.exit(1);
}

// Test SMS sending
console.log('2. Testing SMS Send...');
const sms = africastalking.SMS;

sms.send({
  to: testPhones,
  message: 'Hello from School Management System! This is a test message.',
  from: 'AFRICASTKNG'
})
.then(response => {
  console.log('✓ SMS Send Response:');
  console.log(JSON.stringify(response, null, 2));
  console.log('');
  
  // Check database
  console.log('3. Checking Database...');
  const dbPath = path.join(__dirname, 'database/school.db');
  const db = new sqlite3.Database(dbPath);
  
  // Check if SMS tables exist
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='sms_settings'", (err, row) => {
    if (err) {
      console.error('✗ Database error:', err.message);
    } else if (!row) {
      console.log('✗ SMS tables not found in database');
      console.log('   Run migration: node server/migrations/add_sms_tables.js');
    } else {
      console.log('✓ SMS tables exist');
      
      // Check settings
      db.get('SELECT * FROM sms_settings WHERE id = 1', (err, settings) => {
        if (err) {
          console.error('✗ Error reading settings:', err.message);
        } else if (!settings) {
          console.log('✗ No SMS settings found');
          console.log('   Need to initialize settings in database');
        } else {
          console.log('✓ SMS Settings:');
          console.log('   Enabled:', settings.enabled);
          console.log('   Username:', settings.username);
          console.log('   Sender ID:', settings.sender_id);
          console.log('   Test Mode:', settings.test_mode);
          console.log('   Daily Limit:', settings.daily_limit);
        }
        
        // Check recipients
        db.all(`
          SELECT 
            s.id,
            s.first_name || ' ' || s.last_name as name,
            s.phone as student_phone,
            s.parent_phone,
            s.parent_name
          FROM students s
          WHERE s.status = 'active'
        `, (err, students) => {
          if (err) {
            console.error('✗ Error reading students:', err.message);
          } else {
            console.log('\n4. Available Recipients:');
            console.log('   Total Students:', students.length);
            
            let recipientCount = 0;
            students.forEach(student => {
              if (student.student_phone && student.student_phone.trim()) {
                console.log(`   - ${student.name} (student): ${student.student_phone}`);
                recipientCount++;
              }
              if (student.parent_phone && student.parent_phone.trim()) {
                console.log(`   - ${student.parent_name || 'Parent of ' + student.name} (parent): ${student.parent_phone}`);
                recipientCount++;
              }
            });
            
            console.log('   Total Recipients with phones:', recipientCount);
            
            if (recipientCount === 0) {
              console.log('\n⚠️  WARNING: No recipients have phone numbers!');
              console.log('   Add phone numbers to students/parents in the system.');
            }
          }
          
          db.close();
          console.log('\n=== TEST COMPLETE ===');
        });
      });
    }
  });
})
.catch(error => {
  console.error('✗ SMS Send Failed:');
  console.error('   Error:', error.message);
  console.error('   Details:', error);
  console.log('\n=== TEST FAILED ===');
  process.exit(1);
});
