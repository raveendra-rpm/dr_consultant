import Link from 'next/link';
import { CLINIC_PHONE, CLINIC_TEL } from '@/lib/clinicContact';
import SocialLinks from './SocialLinks';
import { T } from './LanguageProvider';

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-inner">
        <div className="footer-banner">
          <div>
            <h2>
              <T en="Consult Dr. Divya Online" hi="डॉ. दिव्या से ऑनलाइन परामर्श लें" />
            </h2>
            <p>
              <T
                en="Choose a time for a private online consultation with Dr. Divya Singh."
                hi="डॉ. दिव्या सिंह के साथ प्राइवेट ऑनलाइन परामर्श के लिए अपनी सुविधाजनक तारीख व समय चुनें।"
              />
            </p>
          </div>
          <Link className="footer-book-link" href="/book-online">
            <T en="Book Your Consultation" hi="अपना परामर्श बुक करें" />{' '}
            <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo notranslate" translate="no">
              <T
                en={<>Dr. Divya <span>Singh</span></>}
                hi={<>डॉ. दिव्या <span>सिंह</span></>}
              />
            </Link>
            <p>
              <T
                en="Obstetrician, Gynaecologist & Fertility Specialist"
                hi="प्रसूति, स्त्री रोग एवं फर्टिलिटी विशेषज्ञ"
              />
            </p>
            <SocialLinks />
          </div>

          <nav className="footer-column" aria-label="Explore">
            <h3>
              <T en="Explore" hi="मुख्य लिंक" />
            </h3>
            <ul>
              <li>
                <Link href="/#about">
                  <T en="About Dr. Divya" hi="डॉ. दिव्या का परिचय" />
                </Link>
              </li>
              <li>
                <Link href="/#expertise">
                  <T en="Area of Interest" hi="प्रमुख विशेषज्ञताएं" />
                </Link>
              </li>
              <li>
                <Link href="/#awards">
                  <T en="Awards & Achievements" hi="सम्मान एवं उपलब्धियां" />
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <T en="Health Tips & Insights" hi="स्वास्थ्य सुझाव एवं ब्लॉग" />
                </Link>
              </li>
            </ul>
          </nav>

          <div className="footer-column">
            <h3>
              <T en="Clinic & Support" hi="क्लिनिक एवं सहायता" />
            </h3>
            <ul>
              <li>
                <a href="https://sudhasurgicalhospital.com" target="_blank" rel="noopener noreferrer">
                  <T
                    en="Sudha Surgical Multispeciality Hospital, Varanasi"
                    hi="सुधा सर्जिकल मल्टीस्पेशलिटी हॉस्पिटल, वाराणसी"
                  />
                </a>
              </li>
              <li>
                <a href="mailto:divyaksinghds@gmail.com" className="notranslate" translate="no">
                  divyaksinghds@<wbr />gmail.com
                </a>
              </li>
              <li>
                <a href={CLINIC_TEL} className="notranslate" translate="no">{CLINIC_PHONE}</a>
              </li>
              <li>
                <Link href="/#faq">
                  <T en="Frequently Asked Questions" hi="अक्सर पूछे जाने वाले सवाल" />
                </Link>
              </li>
            </ul>
          </div>

          <nav className="footer-column" aria-label="Policies">
            <h3>
              <T en="Policies" hi="नीतियां" />
            </h3>
            <ul>
              <li>
                <Link href="/privacy">
                  <T en="Privacy Policy" hi="गोपनीयता नीति (Privacy Policy)" />
                </Link>
              </li>
              <li>
                <Link href="/terms">
                  <T en="Terms & Conditions" hi="नियम एवं शर्तें" />
                </Link>
              </li>
              <li>
                <Link href="/refund">
                  <T en="Refund & Cancellation" hi="रिफंड एवं कैंसिलेशन नीति" />
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom-bar">
          <p>
            <T
              en="© 2026 Dr. Divya Singh. All Rights Reserved."
              hi="© 2026 डॉ. दिव्या सिंह। सर्वाधिकार सुरक्षित।"
            />
          </p>
          <p>
            <T en="Designed & Developed by " hi="डिज़ाइन एवं डेवलपमेंट: " />
            <a
              href="https://sarthaktech.co.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="notranslate"
              translate="no"
            >
              Sarthak Tech
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
