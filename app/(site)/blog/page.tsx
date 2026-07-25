import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getPublishedHealthTips } from '@/lib/getHealthTips';

export const metadata: Metadata = {
  title: "Blog & Health Insights | Dr. Divya Singh",
  description: "Read the latest insights and articles on women's health by Dr. Divya Singh.",
  openGraph: {
    title: "Blog & Health Insights | Dr. Divya Singh",
    description: "Read the latest insights and articles on women's health by Dr. Divya Singh.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Blog & Health Insights | Dr. Divya Singh",
    description: "Read the latest insights and articles on women's health by Dr. Divya Singh.",
  }
};

import Script from 'next/script';

export default async function Page() {
  const healthTips = await getPublishedHealthTips();

  return (
    <>
      <section className="blog-section" id="blog">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Health &amp; Wellness</span>
                <h2>Health Tips &amp; Insights</h2>
                <div className="divider"></div>
                <p>Expert guidance on PCOS, pregnancy care, fertility and women's wellness — by Dr. Divya Singh.</p>
            </div>

            <div className="blog-grid">

                {healthTips.length === 0 && (
                  <p className="text-center" style={{ gridColumn: '1 / -1' }}>New articles are on the way — check back soon.</p>
                )}

                {healthTips.map((tip, i) => (
                  <Link
                    key={tip._id}
                    href={`/blog/${tip.slug}`}
                    className="blog-card reveal-up"
                    style={{ '--delay': `${0.1 * ((i % 3) + 1)}s` } as React.CSSProperties}
                  >
                    <div className="blog-card-img">
                      <Image
                        src={tip.coverImage}
                        width={800}
                        height={800}
                        style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
                        alt={tip.title}
                      />
                      <span className="blog-card-tag">{tip.tag}</span>
                    </div>
                    <div className="blog-card-body">
                      <span className="blog-card-date">
                        <i className="far fa-calendar-alt"></i>{' '}
                        {new Date(tip.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        &nbsp;·&nbsp; {tip.readMins} min read
                      </span>
                      <h3>{tip.title}</h3>
                      <p>{tip.excerpt}</p>
                      <span className="blog-card-link">Read Article <i className="fas fa-arrow-right"></i></span>
                    </div>
                  </Link>
                ))}

            </div>{/*  */}


        </div>
    </section>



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
                        <p>contact@drdivyasingh.com</p>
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
