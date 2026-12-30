import Image from 'next/image';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import { T } from './LanguageProvider';

const questions = [
  {
    questionEn: 'What does Dr. Divya Singh specialize in, and can I discuss pregnancy concerns online?',
    questionHi: 'डॉ. दिव्या सिंह किन बीमारियों की विशेषज्ञ हैं, और क्या मैं प्रेग्नेंसी से जुड़ी समस्याओं पर ऑनलाइन सलाह ले सकती हूँ?',
    answers: [
      {
        en: 'Dr. Divya Singh is an obstetrician and gynaecologist. She provides care in high-risk pregnancy, gynae endoscopy, and fertility treatments.',
        hi: 'डॉ. दिव्या सिंह एक अनुभवी प्रसूति एवं स्त्री रोग विशेषज्ञ हैं। वे हाई-रिस्क प्रेग्नेंसी (जटिल गर्भावस्था), गायनी एंडोस्कोपी (दूरबीन सर्जरी) और फर्टिलिटी इलाज में विशेषज्ञ सेवाएं देती हैं।',
      },
      {
        en: 'Yes, online consultations are great for routine pregnancy follow-ups, discussing symptoms, and reviewing scan reports. However, physical emergencies require an immediate in-clinic visit.',
        hi: 'जी हाँ, प्रेग्नेंसी के नियमित फॉलो-अप, लक्षणों पर चर्चा और अल्ट्रासाउंड/जांच रिपोर्ट दिखाने के लिए ऑनलाइन परामर्श बहुत उपयोगी है। हालांकि, किसी भी आपातकालीन स्थिति (इमरजेंसी) में तुरंत अस्पताल आकर दिखाना ज़रूरी है।',
      },
    ],
  },
  {
    questionEn: 'How does the video consultation work?',
    questionHi: 'ऑनलाइन वीडियो परामर्श (Video Consultation) कैसे होता है?',
    answers: [
      {
        en: 'Once you book a slot and complete the payment, you will receive a secure video link via WhatsApp and email. Simply click the link at your scheduled time to connect with Dr. Divya directly from your phone or computer.',
        hi: 'स्लॉट बुक करने के बाद आपको आपके WhatsApp और ईमेल पर एक सुरक्षित वीडियो कॉल लिंक भेजा जाएगा। तय समय पर बस उस लिंक पर क्लिक करके आप सीधे अपने फोन या कंप्यूटर से डॉ. दिव्या से जुड़ सकती हैं।',
      },
      {
        en: 'No special app is required. The video link works directly in your web browser on your smartphone, tablet, or laptop.',
        hi: 'इसके लिए किसी अलग ऐप की ज़रूरत नहीं होती — वीडियो लिंक आपके स्मार्टफोन, टैबलेट या लैपटॉप पर आसानी से खुल जाता है।',
      },
      {
        en: "Don't worry. If the call drops due to internet issues, we will try to reconnect immediately. If the connection fails entirely, we will quickly arrange a phone call or reschedule your slot.",
        hi: 'चिंता न करें — यदि इंटरनेट की वजह से कॉल कट जाती है, तो हम तुरंत दोबारा जुड़ने की कोशिश करते हैं। ज़रूरत पड़ने पर फोन कॉल के ज़रिए बात कराई जाती है या आपका स्लॉट दोबारा तय कर दिया जाता है।',
      },
    ],
  },
  {
    questionEn: 'Can I share my reports and consult in Hindi?',
    questionHi: 'क्या मैं अपनी पुरानी रिपोर्ट्स भेज सकती हूँ और हिंदी में बात कर सकती हूँ?',
    answers: [
      {
        en: 'Yes, you can easily upload your past medical reports, prescriptions, or ultrasound scans through WhatsApp before your consultation so the doctor can review them in advance.',
        hi: 'जी हाँ, परामर्श से पहले आप अपनी पुरानी मेडिकल रिपोर्ट्स, पर्चे या अल्ट्रासाउंड स्कैन आसानी से WhatsApp पर भेज सकती हैं ताकि डॉक्टर पहले से उन्हें देख सकें।',
      },
      {
        en: 'Dr. Divya is fluent in both Hindi and English. You can discuss your health concerns comfortably in the language you prefer.',
        hi: 'डॉ. दिव्या हिंदी और अंग्रेज़ी दोनों भाषाओं में सहज रूप से बात करती हैं। आप अपनी सुविधा अनुसार बिना किसी झिझक के अपनी समस्या बता सकती हैं।',
      },
    ],
  },
  {
    questionEn: 'When will I get my e-prescription, and can I use it at a pharmacy?',
    questionHi: 'मुझे दवाइयों का पर्चा (E-Prescription) कब मिलेगा और क्या यह मेडिकल स्टोर पर मान्य होगा?',
    answers: [
      {
        en: "Your e-prescription and a summary of the doctor's advice will be sent to your WhatsApp and registered email address within 15-30 minutes after the consultation ends.",
        hi: 'परामर्श पूरा होने के 15–30 मिनट के भीतर आपका डिजिटल पर्चा (ई-प्रिस्क्रिप्शन) और डॉक्टर की सलाह आपके WhatsApp और ईमेल पर भेज दी जाती है।',
      },
      {
        en: 'The e-prescription provided after your consultation is completely valid and accepted by all pharmacies and diagnostic centers across India.',
        hi: 'यह ई-प्रिस्क्रिप्शन पूरी तरह वैध है और भारत के सभी मेडिकल स्टोर्स व जांच केंद्रों (डायग्नोस्टिक लैब्स) पर स्वीकार किया जाता है।',
      },
    ],
  },
  {
    questionEn: 'What is your refund and reschedule policy?',
    questionHi: 'अपॉइंटमेंट का समय बदलने या कैंसिल करने पर रिफंड का क्या नियम है?',
    answers: [
      {
        en: 'You can reschedule your appointment up to 2 hours before the scheduled time at no extra cost. If you need to cancel, full refunds are provided for cancellations made at least 12 hours in advance.',
        hi: 'आप तय समय से 2 घंटे पहले तक बिना किसी अतिरिक्त शुल्क के अपना अपॉइंटमेंट री-शेड्यूल कर सकती हैं। यदि कैंसिल करना हो, तो कम से कम 12 घंटे पहले सूचना देने पर पूरा रिफंड दिया जाता है।',
      },
    ],
  },
  {
    questionEn: 'Is my personal health information kept private and secure?',
    questionHi: 'क्या मेरी स्वास्थ्य संबंधी जानकारी पूरी तरह गोपनीय और सुरक्षित रहती है?',
    answers: [
      {
        en: 'We prioritize your privacy. All video calls are end-to-end encrypted, and your medical records and history are kept strictly confidential.',
        hi: 'आपकी गोपनीयता हमारी सर्वोच्च प्राथमिकता है। सभी वीडियो कॉल्स पूरी तरह सुरक्षित होती हैं और आपकी मेडिकल हिस्ट्री व रिपोर्ट्स को पूरी तरह गोपनीय रखा जाता है।',
      },
    ],
  },
];

export default function ConsultationFaq() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="faq-container">
        <div className="faq-left">
          <div className="faq-intro">
            <span className="eyebrow-label">
              <T en="Common Questions" hi="सामान्य प्रश्न" />
            </span>
            <h2 id="faq-title">
              <T
                en={
                  <>
                    Frequently Asked <span>Questions</span>
                  </>
                }
                hi={
                  <>
                    अक्सर पूछे जाने वाले <span>सवाल</span>
                  </>
                }
              />
            </h2>
            <p>
              <T
                en="Everything you need to know about consulting Dr. Divya online."
                hi="डॉ. दिव्या से ऑनलाइन परामर्श लेने से जुड़ी हर ज़रूरी जानकारी।"
              />
            </p>
          </div>

          <div className="faq-help-card">
            <div className="faq-help-top">
              <div className="faq-help-avatar">
                <Image
                  src="/assets/dr_divya.jpeg"
                  alt="Dr. Divya Singh"
                  width={44}
                  height={44}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
            <h3>
              <T en="Ask Our Clinic" hi="क्लिनिक टीम से पूछें" />
            </h3>
            <p>
              <T
                en="Still unsure? Message our clinic team on WhatsApp for quick help with your booking."
                hi="मन में कोई सवाल है? बुकिंग में तुरंत मदद के लिए हमारी क्लिनिक टीम को WhatsApp पर मैसेज करें।"
              />
            </p>
            <a
              href={CLINIC_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="faq-help-btn"
            >
              <span>
                <T en="Start a chat" hi="चैट शुरू करें" />
              </span>
              <span aria-hidden="true">&rsaquo;</span>
            </a>
          </div>
        </div>

        <div className="faq-list">
          {questions.map(({ questionEn, questionHi, answers }, index) => (
            <details key={questionEn} className="faq-item" name="consultation-faq" open={index === 0}>
              <summary className="faq-question">
                <span>
                  <T en={questionEn} hi={questionHi} />
                </span>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <div className="faq-answer">
                {answers.map((answer) => (
                  <p key={answer.en}>
                    <T en={answer.en} hi={answer.hi} />
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
