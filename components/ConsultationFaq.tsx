import Image from 'next/image';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';

const questions = [
  {
    question: 'What does Dr. Divya Singh specialize in, and can I discuss pregnancy concerns online?',
    answers: [
      'Dr. Divya Singh is an obstetrician and gynaecologist. She provides care in high-risk pregnancy, gynae endoscopy, and fertility treatments.',
      'Yes, online consultations are great for routine pregnancy follow-ups, discussing symptoms, and reviewing scan reports. However, physical emergencies require an immediate in-clinic visit.',
    ],
  },
  {
    question: 'How does the video consultation work?',
    answers: [
      'Once you book a slot and complete the payment, you will receive a secure video link via WhatsApp and email. Simply click the link at your scheduled time to connect with Dr. Divya directly from your phone or computer.',
      'No special app is required. The video link works directly in your web browser on your smartphone, tablet, or laptop.',
      "Don't worry. If the call drops due to internet issues, we will try to reconnect immediately. If the connection fails entirely, we will quickly arrange a phone call or reschedule your slot.",
    ],
  },
  {
    question: 'Can I share my reports and consult in Hindi?',
    answers: [
      'Yes, you can easily upload your past medical reports, prescriptions, or ultrasound scans through WhatsApp before your consultation so the doctor can review them in advance.',
      'Dr. Divya is fluent in both Hindi and English. You can discuss your health concerns comfortably in the language you prefer.',
    ],
  },
  {
    question: 'When will I get my e-prescription, and can I use it at a pharmacy?',
    answers: [
      "Your e-prescription and a summary of the doctor's advice will be sent to your WhatsApp and registered email address within 15-30 minutes after the consultation ends.",
      'The e-prescription provided after your consultation is completely valid and accepted by all pharmacies and diagnostic centers across India.',
    ],
  },
  {
    question: 'What is your refund and reschedule policy?',
    answers: [
      'You can reschedule your appointment up to 2 hours before the scheduled time at no extra cost. If you need to cancel, full refunds are provided for cancellations made at least 12 hours in advance.',
    ],
  },
  {
    question: 'Is my personal health information kept private and secure?',
    answers: [
      'We prioritize your privacy. All video calls are end-to-end encrypted, and your medical records and history are kept strictly confidential.',
    ],
  },
];

export default function ConsultationFaq() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="faq-container">
        <div className="faq-left">
          <div className="faq-intro">
            <span className="eyebrow-label">Common Questions</span>
            <h2 id="faq-title">
              Frequently Asked <span>Questions</span>
            </h2>
            <p>Everything you need to know about consulting Dr. Divya online.</p>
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
            <h3>Ask Our Clinic</h3>
            <p>Still unsure? Message our clinic team on WhatsApp for quick help with your booking.</p>
            <a
              href={CLINIC_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="faq-help-btn"
            >
              <span>Start a chat</span>
              <span aria-hidden="true">&rsaquo;</span>
            </a>
          </div>
        </div>

        <div className="faq-list">
          {questions.map(({ question, answers }, index) => (
            <details key={question} className="faq-item" name="consultation-faq" open={index === 0}>
              <summary className="faq-question">
                <span>{question}</span>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <div className="faq-answer">
                {answers.map((answer) => <p key={answer}>{answer}</p>)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
