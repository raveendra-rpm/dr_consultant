import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Terms & Conditions | Dr. Divya Singh",
  description: "Terms and conditions for consulting Dr. Divya Singh.",
  openGraph: {
    title: "Terms & Conditions | Dr. Divya Singh",
    description: "Terms and conditions for consulting Dr. Divya Singh.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Terms & Conditions | Dr. Divya Singh",
    description: "Terms and conditions for consulting Dr. Divya Singh.",
  }
};

import Script from 'next/script';

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
            <h1>Terms & Conditions</h1>
            <div className="updated-date">Last Updated: July 2026</div>

            <h2>1. Acceptance of Terms</h2>
            <p>By booking an online consultation with Dr. Divya Singh, you agree to be bound by these Terms & Conditions. Please read them carefully before using our services.</p>

            <h2>2. Nature of Online Consultation</h2>
            <p>Our teleconsultation service connects patients with Dr. Divya Singh for non-emergency medical advice. Please note that online consultations have inherent limitations compared to physical examinations. The advice provided is based on the medical history and information you provide.</p>
            <p><strong>IMPORTANT:</strong> In case of a medical emergency (e.g., severe pain, heavy bleeding, loss of consciousness), please visit the nearest hospital or emergency room immediately. Do not rely on online consultations for urgent care.</p>

            <h2>3. Patient Responsibilities</h2>
            <ul>
                <li>You must provide accurate, current, and complete medical and personal information during the booking process and consultation.</li>
                <li>You are responsible for ensuring a stable internet connection and a quiet environment for the video or audio call.</li>
                <li>You must be at least 18 years old to book a consultation, or be accompanied by a parent/guardian if a minor.</li>
            </ul>

            <h2>4. Prescriptions</h2>
            <p>E-prescriptions will be issued entirely at the doctor's discretion based on the diagnosis during the online consultation. Certain restricted drugs or medications requiring physical evaluation will not be prescribed online as per telemedicine guidelines.</p>

            <h2>5. Intellectual Property</h2>
            <p>All content, designs, and materials on this website are the intellectual property of Dr. Divya Singh and may not be copied, reproduced, or used without written permission.</p>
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
