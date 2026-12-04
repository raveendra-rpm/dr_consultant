import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CLINIC_PHONE, CLINIC_TEL, CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | Dr. Divya Singh",
  description: "Privacy policy and data protection for Dr. Divya Singh's clinic.",
  path: '/privacy',
});

import Script from 'next/script';

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
            <h1>Privacy Policy</h1>
            <div className="updated-date">Last Updated: July 2026</div>

            <h2>1. Introduction</h2>
            <p>Welcome to Dr. Divya Singh's Online Consultation Platform. We are committed to protecting the privacy and security of our patients' personal and medical information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our online medical consultation services.</p>

            <h2>2. Information We Collect</h2>
            <p>During your interaction with our online consultation platform, we may collect the following types of information:</p>
            <ul>
                <li><strong>Personal Identification Information:</strong> Name, age, gender, contact number, email address, and residential address.</li>
                <li><strong>Medical Information:</strong> Past medical history, current symptoms, prescriptions, medical reports, and other health-related data necessary for accurate diagnosis.</li>
                <li><strong>Payment Information:</strong> Transaction details necessary for processing consultation fees (processed securely via third-party payment gateways; we do not store full credit card details).</li>
            </ul>

            <h2>3. How We Use Your Information</h2>
            <p>Your information is used strictly for the following purposes:</p>
            <ul>
                <li>Providing and managing online medical consultations and generating e-prescriptions.</li>
                <li>Communicating with you regarding appointment confirmations, rescheduling, and follow-ups.</li>
                <li>Processing payments securely.</li>
                <li>Complying with legal and regulatory medical record-keeping obligations in India.</li>
            </ul>

            <h2>4. Data Protection & Confidentiality</h2>
            <p>We adhere to strict medical confidentiality protocols. All video consultations are end-to-end encrypted, and your medical records are stored securely. We do not sell, rent, or trade your personal or medical data to third parties.</p>

            <h2>5. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy or how your data is handled, please contact us at:</p>
            <p><strong>Email:</strong> <a href="mailto:divyaksinghds@gmail.com">divyaksinghds@gmail.com</a><br />
            <strong>Phone:</strong> <a href={CLINIC_TEL}>{CLINIC_PHONE}</a></p>
        </div>
    </section>

    

    {/*  */}
    <a href={CLINIC_WHATSAPP_URL} className="floating-whatsapp" target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp">
        <i className="fab fa-whatsapp"></i>
    </a>

    

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
