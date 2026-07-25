import nodemailer from 'nodemailer';

export const sendBookingEmail = async (bookingDetails: any) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, ''),
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: process.env.GMAIL_USER, // Send email to the doctor/admin
    subject: `New Booking: ${bookingDetails.patientName} on ${bookingDetails.date}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        <div style="background-color: #9e2a4a; padding: 25px 20px; text-align: center; color: #ffffff;">
          <h2 style="margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">New Booking Received!</h2>
          <p style="margin: 8px 0 0; opacity: 0.9; font-size: 15px;">Dr. Divya Singh - Online Consultation</p>
        </div>
        
        <div style="padding: 30px;">
          <h3 style="color: #9e2a4a; margin-top: 0; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px; font-size: 18px;">Patient Information</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 15px;">
            <tr>
              <td style="padding: 10px 0; color: #666; width: 40%;"><strong>Name</strong></td>
              <td style="padding: 10px 0; color: #222; font-weight: bold;">${bookingDetails.patientName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Age</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">${bookingDetails.age} Years</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Phone Number</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">
                <a href="tel:${bookingDetails.phone}" style="color: #9e2a4a; text-decoration: none; font-weight: bold;">${bookingDetails.phone}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Email ID</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">${bookingDetails.email || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Patient Type</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">
                <span style="background-color: #ffe8ee; color: #9e2a4a; padding: 4px 12px; border-radius: 15px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">
                  ${bookingDetails.patientType === 'new' ? 'New Patient' : 'Existing Patient'}
                </span>
              </td>
            </tr>
          </table>

          <h3 style="color: #9e2a4a; margin-top: 0; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px; font-size: 18px;">Appointment Details</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 15px;">
            <tr>
              <td style="padding: 10px 0; color: #666; width: 40%;"><strong>Type</strong></td>
              <td style="padding: 10px 0; color: #222; font-weight: bold; text-transform: capitalize;">${bookingDetails.consultationType} Consult</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Date</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">${bookingDetails.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Time Slot</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5;">
                <span style="display: inline-block; background: #f0f4f8; border: 1px solid #d1d5db; padding: 4px 10px; border-radius: 6px; font-weight: bold; color: #111;">
                  ${bookingDetails.timeSlot}
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #666; border-top: 1px solid #f5f5f5;"><strong>Reason</strong></td>
              <td style="padding: 10px 0; color: #222; border-top: 1px solid #f5f5f5; line-height: 1.5;">${bookingDetails.reason}</td>
            </tr>
          </table>

          <div style="background-color: #fafafa; border: 1px dashed #c0c0c0; padding: 20px; border-radius: 8px;">
            <table style="width: 100%;">
              <tr>
                <td style="color: #555; font-size: 14px;"><strong>Payment Method:</strong><br/> <span style="text-transform: uppercase;">Pay at Clinic / Online</span></td>
                <td style="text-align: right; color: #222; font-size: 22px;"><strong>Total: &#8377;${bookingDetails.price}</strong></td>
              </tr>
            </table>
          </div>
        </div>
        
        <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; color: #6b7280; font-size: 13px;">This is an automated notification from Dr. Divya Singh's Website.</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Booking email sent successfully to', process.env.GMAIL_USER);
  } catch (error) {
    console.error('Error sending booking email:', error);
    throw error; // Propagate error if we want it to fail or log
  }
};
