import type { Metadata } from 'next';
import Script from 'next/script';
import { pageMetadata } from '@/lib/seo';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import { T } from '@/components/LanguageProvider';

export const metadata: Metadata = pageMetadata({
  title: 'Terms & Conditions | Dr. Divya Singh',
  description: 'Terms and conditions for consulting Dr. Divya Singh.',
  path: '/terms',
});

export default function Page() {
  return (
    <>
      <section className="legal-section">
        <div className="legal-container">
          <T
            en={
              <>
                <h1>Terms &amp; Conditions</h1>
                <div className="updated-date">Last Updated: July 2026</div>

                <h2>1. Acceptance of Terms</h2>
                <p>
                  By booking an online consultation with Dr. Divya Singh, you agree to be bound by these Terms &amp; Conditions.
                  Please read them carefully before using our services.
                </p>

                <h2>2. Nature of Online Consultation</h2>
                <p>
                  Our teleconsultation service connects patients with Dr. Divya Singh for non-emergency medical advice. Please note
                  that online consultations have inherent limitations compared to physical examinations. The advice provided is
                  based on the medical history and information you provide.
                </p>
                <p>
                  <strong>IMPORTANT:</strong> In case of a medical emergency (e.g., severe pain, heavy bleeding, loss of
                  consciousness), please visit the nearest hospital or emergency room immediately. Do not rely on online
                  consultations for urgent care.
                </p>

                <h2>3. Patient Responsibilities</h2>
                <ul>
                  <li>
                    You must provide accurate, current, and complete medical and personal information during the booking process and
                    consultation.
                  </li>
                  <li>
                    You are responsible for ensuring a stable internet connection and a quiet environment for the video or audio
                    call.
                  </li>
                  <li>
                    You must be at least 18 years old to book a consultation, or be accompanied by a parent/guardian if a minor.
                  </li>
                </ul>

                <h2>4. Prescriptions</h2>
                <p>
                  E-prescriptions will be issued entirely at the doctor&apos;s discretion based on the diagnosis during the online
                  consultation. Certain restricted drugs or medications requiring physical evaluation will not be prescribed online
                  as per telemedicine guidelines.
                </p>

                <h2>5. Intellectual Property</h2>
                <p>
                  All content, designs, and materials on this website are the intellectual property of Dr. Divya Singh and may not
                  be copied, reproduced, or used without written permission.
                </p>
              </>
            }
            hi={
              <>
                <h1>नियम एवं शर्तें (Terms &amp; Conditions)</h1>
                <div className="updated-date">अंतिम अपडेट: जुलाई 2026</div>

                <h2>1. शर्तों की स्वीकृति</h2>
                <p>
                  डॉ. दिव्या सिंह के साथ ऑनलाइन परामर्श बुक करके आप इन नियमों एवं शर्तों से सहमत होते हैं। कृपया हमारी सेवाओं का
                  उपयोग करने से पहले इन्हें ध्यान से पढ़ें।
                </p>

                <h2>2. ऑनलाइन परामर्श का स्वरूप</h2>
                <p>
                  हमारी टेली-कंसल्टेशन सेवा गैर-आपातकालीन (non-emergency) चिकित्सा सलाह के लिए है। ऑनलाइन परामर्श आपके द्वारा बताई
                  गई मेडिकल हिस्ट्री और साझा की गई रिपोर्ट्स पर आधारित होता है।
                </p>
                <p>
                  <strong>महत्वपूर्ण:</strong> किसी भी मेडिकल इमरजेंसी (जैसे तेज़ दर्द, अत्यधिक रक्तस्राव या बेहोशी) की स्थिति में
                  ऑनलाइन परामर्श पर निर्भर न रहें — तुरंत नज़दीकी अस्पताल में संपर्क करें।
                </p>

                <h2>3. मरीज़ की ज़िम्मेदारियां</h2>
                <ul>
                  <li>बुकिंग और परामर्श के समय अपनी सही और पूरी स्वास्थ्य जानकारी साझा करें।</li>
                  <li>वीडियो कॉल के समय अच्छी इंटरनेट कनेक्टिविटी और शांत वातावरण सुनिश्चित करें।</li>
                  <li>परामर्श बुक करने के लिए आयु 18 वर्ष या अधिक होनी चाहिए (कम आयु होने पर अभिभावक की उपस्थिति आवश्यक है)।</li>
                </ul>

                <h2>4. ई-प्रिस्क्रिप्शन</h2>
                <p>
                  ई-प्रिस्क्रिप्शन पूरी तरह डॉक्टर के चिकित्सीय निर्णय पर आधारित होगा। टेलीमेडिसिन दिशानिर्देशों के अनुसार कुछ
                  विशेष दवाएं बिना शारीरिक जांच के ऑनलाइन नहीं लिखी जा सकतीं।
                </p>

                <h2>5. बौद्धिक संपदा</h2>
                <p>
                  इस वेबसाइट की सभी सामग्री और डिज़ाइन डॉ. दिव्या सिंह की संपत्ति हैं और बिना लिखित अनुमति के कॉपी या उपयोग नहीं
                  किए जा सकते।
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
