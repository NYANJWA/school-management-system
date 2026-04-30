const http = require('http');

console.log('Testing backend API...\n');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/dashboard/test',
  method: 'GET'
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
    
    try {
      const json = JSON.parse(data);
      console.log('Parsed Data:');
      console.log('- Total Students:', json.data.totalStudents);
      console.log('- Total Teachers:', json.data.totalTeachers);
      console.log('- Total Support Staff:', json.data.totalSupportStaff);
      console.log('- Total Classes:', json.data.totalClasses);
    } catch (e) {
      console.error('Error parsing JSON:', e.message);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.end();
