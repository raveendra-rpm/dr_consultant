import type { Metadata } from 'next';
import Script from 'next/script';
import { pageMetadata } from '@/lib/seo';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import { T } from '@/components/LanguageProvider';

export const metadata: Metadata = pageMetadata({
  title: 'Refund Policy | Dr. Divya Singh',
  description: 'Refund and cancellation policy for online consultations.',
  path: '/refund',
});

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
          <T
            en={
              <>
                <h1>Refund &amp; Cancellation</h1>
                <div className="updated-date">Last Updated: July 2026</div>

                <h2>1. Appointment Cancellation by Patient</h2>
                <p>We understand that unexpected events occur. If you need to cancel your appointment, please note our policy:</p>
                <ul>
                  <li>
                    <strong>Cancellations made more than 24 hours</strong> before the scheduled consultation time are eligible for a
                    100% refund.
                  </li>
                  <li>
                    <strong>Cancellations made within 24 hours</strong> of the scheduled time are non-refundable.
                  </li>
                  <li>
                    <strong>No-shows:</strong> If you fail to join the online consultation at the scheduled time without prior
                    notice, the fee will be forfeited and no refund will be provided.
                  </li>
                </ul>

                <h2>2. Rescheduling Policy</h2>
                <ul>
                  <li>
                    You may reschedule your appointment for free up to <strong>12 hours</strong> before the scheduled time.
                  </li>
                  <li>
                    Rescheduling requests made less than 12 hours prior may be treated as a cancellation, subject to the
                    doctor&apos;s discretion.
                  </li>
                </ul>

                <h2>3. Cancellation by the Doctor/Clinic</h2>
                <p>
                  In rare circumstances, Dr. Divya Singh may need to cancel or reschedule an appointment due to medical emergencies
                  or unforeseen technical issues. In such cases:
                </p>
                <ul>
                  <li>We will notify you as soon as possible.</li>
                  <li>You will be offered a priority rescheduled slot.</li>
                  <li>
                    If the new time does not work for you, a <strong>full 100% refund</strong> will be initiated immediately.
                  </li>
                </ul>

                <h2>4. Refund Processing Time</h2>
                <p>
                  Approved refunds will be credited back to your original mode of payment (Credit Card, UPI, Net Banking, etc.)
                  within <strong>5 to 7 business days</strong> depending on your bank&apos;s processing times.
                </p>
              </>
            }
            hi={
              <>
                <h1>रिफंड एवं कैंसिलेशन नीति</h1>
                <div className="updated-date">अंतिम अपडेट: जुलाई 2026</div>

                <h2>1. मरीज़ द्वारा अपॉइंटमेंट कैंसिल करना</h2>
                <p>यदि आपको अपना अपॉइंटमेंट कैंसिल करना पड़े, तो कृपया निम्नलिखित नियमों का ध्यान रखें:</p>
                <ul>
                  <li>
                    तय समय से <strong>24 घंटे से अधिक पहले</strong> कैंसिल करने पर 100% रिफंड देय होगा।
                  </li>
                  <li>
                    तय समय के <strong>24 घंटे के भीतर</strong> कैंसिल करने पर शुल्क रिफंड नहीं होगा।
                  </li>
                  <li>
                    <strong>उपस्थित न होना (No-show):</strong> बिना पूर्व सूचना के तय समय पर कॉल से न जुड़ने पर रिफंड देय नहीं होगा।
                  </li>
                </ul>

                <h2>2. समय बदलने (Rescheduling) की नीति</h2>
                <ul>
                  <li>
                    आप तय समय से <strong>12 घंटे पहले</strong> तक निःशुल्क अपना स्लॉट बदल सकती हैं।
                  </li>
                  <li>12 घंटे से कम समय बचने पर किया गया अनुरोध डॉक्टर/क्लिनिक की सहमति के अधीन होगा।</li>
                </ul>

                <h2>3. डॉक्टर या क्लिनिक द्वारा कैंसिलेशन</h2>
                <p>
                  किसी आपातकालीन मेडिकल स्थिति या तकनीकी कारण से यदि डॉ. दिव्या सिंह को अपॉइंटमेंट बदलना या रद्द करना पड़ता है, तो:
                </p>
                <ul>
                  <li>आपको तुरंत सूचित किया जाएगा।</li>
                  <li>प्राथमिकता के आधार पर नया स्लॉट दिया जाएगा।</li>
                  <li>
                    नया समय उपयुक्त न होने पर <strong>100% पूरा रिफंड</strong> तुरंत जारी कर दिया जाएगा।
                  </li>
                </ul>

                <h2>4. रिफंड मिलने का समय</h2>
                <p>
                  स्वीकृत रिफंड आपके मूल भुगतान माध्यम (UPI, कार्ड, नेट बैंकिंग आदि) में बैंक प्रक्रिया के अनुसार{' '}
                  <strong>5 से 7 कार्यदिवसों</strong> में वापस आ जाता है।
                </p>
              </>
            }
          />
        </div>
      </section>

      <a
        href={CLINIC_WHATSAPP_URL}
        className="floating-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <i className="fab fa-whatsapp"></i>
      </a>

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
