import type { Metadata } from 'next';
import Script from 'next/script';
import { pageMetadata } from '@/lib/seo';
import { CLINIC_PHONE, CLINIC_TEL, CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import { T } from '@/components/LanguageProvider';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy | Dr. Divya Singh',
  description: "Privacy policy and data protection for Dr. Divya Singh's clinic.",
  path: '/privacy',
});

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
          <T
            en={
              <>
                <h1>Privacy Policy</h1>
                <div className="updated-date">Last Updated: July 2026</div>

                <h2>1. Introduction</h2>
                <p>
                  Welcome to Dr. Divya Singh&apos;s Online Consultation Platform. We are committed to protecting the privacy and
                  security of our patients&apos; personal and medical information. This Privacy Policy explains how we collect,
                  use, disclose, and safeguard your information when you use our online medical consultation services.
                </p>

                <h2>2. Information We Collect</h2>
                <p>During your interaction with our online consultation platform, we may collect the following types of information:</p>
                <ul>
                  <li>
                    <strong>Personal Identification Information:</strong> Name, age, gender, contact number, email address, and
                    residential address.
                  </li>
                  <li>
                    <strong>Medical Information:</strong> Past medical history, current symptoms, prescriptions, medical reports,
                    and other health-related data necessary for accurate diagnosis.
                  </li>
                  <li>
                    <strong>Payment Information:</strong> Transaction details necessary for processing consultation fees (processed
                    securely via third-party payment gateways; we do not store full credit card details).
                  </li>
                </ul>

                <h2>3. How We Use Your Information</h2>
                <p>Your information is used strictly for the following purposes:</p>
                <ul>
                  <li>Providing and managing online medical consultations and generating e-prescriptions.</li>
                  <li>Communicating with you regarding appointment confirmations, rescheduling, and follow-ups.</li>
                  <li>Processing payments securely.</li>
                  <li>Complying with legal and regulatory medical record-keeping obligations in India.</li>
                </ul>

                <h2>4. Data Protection &amp; Confidentiality</h2>
                <p>
                  We adhere to strict medical confidentiality protocols. All video consultations are end-to-end encrypted, and your
                  medical records are stored securely. We do not sell, rent, or trade your personal or medical data to third parties.
                </p>

                <h2>5. Contact Us</h2>
                <p>If you have any questions about this Privacy Policy or how your data is handled, please contact us at:</p>
                <p>
                  <strong>Email:</strong> <a href="mailto:divyaksinghds@gmail.com">divyaksinghds@gmail.com</a>
                  <br />
                  <strong>Phone:</strong> <a href={CLINIC_TEL}>{CLINIC_PHONE}</a>
                </p>
              </>
            }
            hi={
              <>
                <h1>गोपनीयता नीति (Privacy Policy)</h1>
                <div className="updated-date">अंतिम अपडेट: जुलाई 2026</div>

                <h2>1. परिचय</h2>
                <p>
                  डॉ. दिव्या सिंह के ऑनलाइन परामर्श प्लेटफॉर्म में आपका स्वागत है। हम अपने मरीज़ों की व्यक्तिगत और स्वास्थ्य संबंधी
                  जानकारी की गोपनीयता व सुरक्षा के लिए पूरी तरह प्रतिबद्ध हैं। यह नीति बताती है कि ऑनलाइन चिकित्सा परामर्श लेते समय
                  आपकी जानकारी का उपयोग और सुरक्षा कैसे की जाती है।
                </p>

                <h2>2. हम कौन-सी जानकारी एकत्र करते हैं</h2>
                <p>ऑनलाइन परामर्श बुकिंग के दौरान हम निम्नलिखित जानकारी एकत्र कर सकते हैं:</p>
                <ul>
                  <li>
                    <strong>व्यक्तिगत जानकारी:</strong> नाम, उम्र, मोबाइल/WhatsApp नंबर और ईमेल पता।
                  </li>
                  <li>
                    <strong>स्वास्थ्य संबंधी जानकारी:</strong> पुरानी मेडिकल हिस्ट्री, वर्तमान लक्षण, पुराने पर्चे और जांच रिपोर्ट्स
                    जो सही निदान के लिए आवश्यक हैं।
                  </li>
                  <li>
                    <strong>भुगतान विवरण:</strong> परामर्श शुल्क से संबंधित लेन-देन विवरण (हम आपके कार्ड या बैंक की गोपनीय जानकारी
                    संग्रहीत नहीं करते)।
                  </li>
                </ul>

                <h2>3. आपकी जानकारी का उपयोग</h2>
                <p>आपकी जानकारी केवल निम्नलिखित उद्देश्यों के लिए उपयोग की जाती है:</p>
                <ul>
                  <li>ऑनलाइन चिकित्सा परामर्श देने और ई-प्रिस्क्रिप्शन तैयार करने के लिए।</li>
                  <li>अपॉइंटमेंट कन्फर्मेशन, समय बदलाव और फॉलो-अप की सूचना देने के लिए।</li>
                  <li>भारतीय चिकित्सा नियमों के अनुसार आवश्यक मेडिकल रिकॉर्ड सुरक्षित रखने के लिए।</li>
                </ul>

                <h2>4. डेटा सुरक्षा और गोपनीयता</h2>
                <p>
                  हम सख्त चिकित्सा गोपनीयता मानकों का पालन करते हैं। सभी वीडियो कॉल्स सुरक्षित होती हैं और हम आपकी व्यक्तिगत या
                  मेडिकल जानकारी किसी तीसरे पक्ष को बेचते या साझा नहीं करते हैं।
                </p>

                <h2>5. संपर्क करें</h2>
                <p>यदि इस गोपनीयता नीति के संबंध में आपका कोई प्रश्न है, तो आप हमसे संपर्क कर सकते हैं:</p>
                <p>
                  <strong>ईमेल:</strong> <a href="mailto:divyaksinghds@gmail.com">divyaksinghds@gmail.com</a>
                  <br />
                  <strong>फ़ोन:</strong> <a href={CLINIC_TEL}>{CLINIC_PHONE}</a>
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
