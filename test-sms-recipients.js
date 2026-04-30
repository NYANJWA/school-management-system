const http = require('http');

console.log('Testing SMS recipients API...\n');

// First, let's check if we need authentication
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/sms/recipients/all',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('=== API RESPONSE ===');
    console.log('Status Code:', res.statusCode);
    console.log('Response:', data);
    console.log('====================\n');
    
    if (res.statusCode === 401 || res.statusCode === 403) {
      console.log('❌ Authentication required. This endpoint needs admin token.');
      console.log('The frontend should be sending the token automatically.');
    } else if (res.statusCode === 200) {
      try {
        const json = JSON.parse(data);
        console.log('✅ Recipients found:', json.length);
        json.forEach(recipient => {
          console.log(`  - ${recipient.name} (${recipient.type}): ${recipient.phone}`);
        });
      } catch (e) {
        console.error('Error parsing JSON:', e.message);
      }
    } else {
      console.log('❌ Unexpected status code');
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.end();
