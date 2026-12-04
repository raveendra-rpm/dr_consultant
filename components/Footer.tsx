import Link from 'next/link';
import { CLINIC_PHONE, CLINIC_TEL } from '@/lib/clinicContact';
import SocialLinks from './SocialLinks';

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-inner">
        <div className="footer-banner">
          <div>
            <h2>Consult Dr. Divya Online</h2>
            <p>Choose a time for a private online consultation with Dr. Divya Singh.</p>
          </div>
          <Link className="footer-book-link" href="/book-online">
            Book Your Consultation <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo">Dr. Divya <span>Singh</span></Link>
            <p>Obstetrician, Gynaecologist &amp; Fertility Specialist</p>
            <SocialLinks />
          </div>

          <nav className="footer-column" aria-label="Explore">
            <h3>Explore</h3>
            <ul>
              <li><Link href="/#about">About Dr. Divya</Link></li>
              <li><Link href="/#expertise">Area of Interest</Link></li>
              <li><Link href="/#awards">Awards &amp; Achievements</Link></li>
              <li><Link href="/blog">Health Tips &amp; Insights</Link></li>
            </ul>
          </nav>

          <div className="footer-column">
            <h3>Clinic &amp; Support</h3>
            <ul>
              <li><a href="https://sudhasurgicalhospital.com" target="_blank" rel="noopener noreferrer">Sudha Surgical Multispeciality Hospital, Varanasi</a></li>
              <li><a href="mailto:divyaksinghds@gmail.com">divyaksinghds@<wbr />gmail.com</a></li>
              <li><a href={CLINIC_TEL}>{CLINIC_PHONE}</a></li>
              <li><Link href="/#faq">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          <nav className="footer-column" aria-label="Policies">
            <h3>Policies</h3>
            <ul>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms &amp; Conditions</Link></li>
              <li><Link href="/refund">Refund &amp; Cancellation</Link></li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom-bar">
          <p>&copy; 2026 Dr. Divya Singh. All Rights Reserved.</p>
          <p>Designed by <a href="https://sarthaktech.co.in/" target="_blank" rel="noopener noreferrer">Sarthak Tech</a></p>
        </div>
      </div>
    </footer>
  );
}
