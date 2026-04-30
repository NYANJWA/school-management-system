const AfricasTalking = require('africastalking');

console.log('=== TESTING SMS SEND ===\n');

const credentials = {
  username: 'sandbox',
  apiKey: 'atsk_6fa0d65aede22cce5e251898fb2f706d6f07f367ff6c02655cf480eddd2f836d33d107de'
};

const africastalking = AfricasTalking({
  apiKey: credentials.apiKey,
  username: credentials.username
});

const sms = africastalking.SMS;

// Test with parent's phone number
const testPhone = '+254797916411';
const testMessage = 'Hello from School Management System! This is a test SMS.';

console.log('Sending SMS to:', testPhone);
console.log('Message:', testMessage);
console.log('');

sms.send({
  to: [testPhone],
  message: testMessage
  // No 'from' field for sandbox
})
.then(response => {
  console.log('✓ SMS SENT SUCCESSFULLY!\n');
  console.log('Response:', JSON.stringify(response, null, 2));
  
  if (response.SMSMessageData && response.SMSMessageData.Recipients) {
    const recipients = response.SMSMessageData.Recipients;
    console.log('\nRecipients:');
    recipients.forEach(recipient => {
      console.log(`  - ${recipient.number}: ${recipient.status} (Cost: ${recipient.cost})`);
    });
  }
})
.catch(error => {
  console.error('✗ SMS SEND FAILED\n');
  console.error('Error:', error.message);
  console.error('Details:', error);
});
