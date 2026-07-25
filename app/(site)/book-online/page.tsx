import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Book Online Consultation | Dr. Divya Singh",
  description: "Book a secure online video consultation with Dr. Divya Singh.",
  openGraph: {
    title: "Book Online Consultation | Dr. Divya Singh",
    description: "Book a secure online video consultation with Dr. Divya Singh.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Book Online Consultation | Dr. Divya Singh",
    description: "Book a secure online video consultation with Dr. Divya Singh.",
  }
};

import Script from 'next/script';
import BookingWizard from '@/components/BookingWizard';

export default function Page() {
  return (
    <>
      {/*  */}
      <BookingWizard />
    {/*  */}
    <section className="cta-section" id="contact">
        <div className="cta-bg-overlay"></div>
        <div className="container cta-container">
            <div className="cta-content reveal-up">
                <span className="eyebrow-label light">Get In Touch</span>
                <h2>Ready to Take Charge<br />of Your Health?</h2>
                <p>Book a private, expert online consultation with Dr. Divya Singh today. Simple, secure, and from the
                    comfort of your home.</p>
                <div className="cta-buttons">
                    <a href="tel:+91XXXXXXXXXX" className="btn-white"><i className="fas fa-phone-volume"></i> Call Now</a>
                    <a href="https://wa.me/91XXXXXXXXXX" className="btn-white-outline"><i className="fab fa-whatsapp"></i>
                        WhatsApp</a>
                </div>
            </div>
            <div className="contact-card reveal-right">
                <h3>Clinic Details</h3>
                <div className="contact-info-row">
                    <i className="fas fa-hospital-alt"></i>
                    <div>
                        <strong>Hospital</strong>
                        <p><a href="https://sudhasurgicalhospital.com" target="_blank" rel="noopener noreferrer"
                                style={{"color":"inherit","textDecoration":"underline"} as React.CSSProperties}>Sudha Surgical Multispeciality
                                Hospital, Varanasi</a></p>
                    </div>
                </div>
                <div className="contact-info-row">
                    <i className="fas fa-phone"></i>
                    <div>
                        <strong>Phone</strong>
                        <p>+91 XXXXX XXXXX</p>
                    </div>
                </div>
                <div className="contact-info-row">
                    <i className="fas fa-envelope"></i>
                    <div>
                        <strong>Email</strong>
                        <p>divyasinghds@gmail.com</p>
                    </div>
                </div>
                <div className="contact-socials">
                    <Link href="#"><i className="fab fa-facebook-f"></i></Link>
                    <Link href="#"><i className="fab fa-instagram"></i></Link>
                    <Link href="#"><i className="fab fa-youtube"></i></Link>
                    <Link href="#"><i className="fab fa-linkedin-in"></i></Link>
                </div>
            </div>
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
