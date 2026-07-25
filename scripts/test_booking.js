const http = require('http');

const postData = JSON.stringify({
  consultationType: 'quick',
  price: 1000,
  durationMins: 15,
  date: new Date().toDateString(),
  timeSlot: '10:00 AM',
  patientName: 'Test User',
  age: 30,
  phone: '9876543210',
  email: 'test@example.com',
  patientType: 'new',
  reason: 'Testing the nodemailer integration'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/bookings',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Body: ${data}`);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();
