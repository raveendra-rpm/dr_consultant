require('dotenv').config({ path: '.env.local' });


// Let's create a JS test that imports nodemailer directly just to verify credentials.
const nodemailer = require('nodemailer');

async function testMail() {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER,
      pass: (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, ''),
    },
  });

  try {
    await transporter.verify();
    console.log('Nodemailer configuration is correct. Credentials work.');
  } catch (error) {
    console.error('Error verifying credentials:', error);
  }
}

testMail();
