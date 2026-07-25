import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Refund Policy | Dr. Divya Singh",
  description: "Refund and cancellation policy for online consultations.",
  openGraph: {
    title: "Refund Policy | Dr. Divya Singh",
    description: "Refund and cancellation policy for online consultations.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Refund Policy | Dr. Divya Singh",
    description: "Refund and cancellation policy for online consultations.",
  }
};

import Script from 'next/script';

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
            <h1>Refund & Cancellation</h1>
            <div className="updated-date">Last Updated: July 2026</div>

            <h2>1. Appointment Cancellation by Patient</h2>
            <p>We understand that unexpected events occur. If you need to cancel your appointment, please note our policy:</p>
            <ul>
                <li><strong>Cancellations made more than 24 hours</strong> before the scheduled consultation time are eligible for a 100% refund.</li>
                <li><strong>Cancellations made within 24 hours</strong> of the scheduled time are non-refundable.</li>
                <li><strong>No-shows:</strong> If you fail to join the online consultation at the scheduled time without prior notice, the fee will be forfeited and no refund will be provided.</li>
            </ul>

            <h2>2. Rescheduling Policy</h2>
            <ul>
                <li>You may reschedule your appointment for free up to <strong>12 hours</strong> before the scheduled time.</li>
                <li>Rescheduling requests made less than 12 hours prior may be treated as a cancellation, subject to the doctor's discretion.</li>
            </ul>

            <h2>3. Cancellation by the Doctor/Clinic</h2>
            <p>In rare circumstances, Dr. Divya Singh may need to cancel or reschedule an appointment due to medical emergencies or unforeseen technical issues. In such cases:</p>
            <ul>
                <li>We will notify you as soon as possible.</li>
                <li>You will be offered a priority rescheduled slot.</li>
                <li>If the new time does not work for you, a <strong>full 100% refund</strong> will be initiated immediately.</li>
            </ul>

            <h2>4. Refund Processing Time</h2>
            <p>Approved refunds will be credited back to your original mode of payment (Credit Card, UPI, Net Banking, etc.) within <strong>5 to 7 business days</strong> depending on your bank's processing times.</p>
        </div>
    </section>

    

    {/*  */}
    <a href="https://wa.me/91XXXXXXXXXX" className="floating-whatsapp" target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp">
        <i className="fab fa-whatsapp"></i>
    </a>

    

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
