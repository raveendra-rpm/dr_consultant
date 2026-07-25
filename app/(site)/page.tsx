import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Dr. Divya Singh | Obstetrician & Gynaecologist",
  description: "Dr. Divya Singh is a highly experienced Obstetrician, Gynaecologist, and Fertility Specialist in Varanasi.",
  openGraph: {
    title: "Dr. Divya Singh | Obstetrician & Gynaecologist",
    description: "Dr. Divya Singh is a highly experienced Obstetrician, Gynaecologist, and Fertility Specialist in Varanasi.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Dr. Divya Singh | Obstetrician & Gynaecologist",
    description: "Dr. Divya Singh is a highly experienced Obstetrician, Gynaecologist, and Fertility Specialist in Varanasi.",
  }
};

import Script from 'next/script';
import { getPublishedHealthTips } from '@/lib/getHealthTips';
import BookingWizard from '@/components/BookingWizard';

export default async function Page() {
  const healthTips = await getPublishedHealthTips(3);

  return (
    <>
      {/*  */}
    <header className="hero" id="home">
        {/*  */}
        <div className="hero-bg">
            <div className="bg-shape shape-1"></div>
            <div className="bg-shape shape-2"></div>
            <div className="bg-shape shape-3"></div>
            <div className="bg-pattern"></div>
        </div>

        <div className="container hero-container">
            <div className="hero-content">
                <div className="subtitle-badge">
                    <span className="pulse-dot"></span>
                    <p className="subtitle">Compassionate Care for Women</p>
                </div>

                <h1 className="hero-title">Dr. Divya <span className="highlight-text">Singh</span></h1>

                <p className="qualifications">MBBS, MS, FMAS, D.MAS, FRM (KIEL, Germany)</p>

                <div className="hero-tags">
                    <span className="tag"><i className="fas fa-hand-holding-medical"></i> Obstetrician</span>
                    <span className="tag"><i className="fas fa-venus"></i> Gynaecologist</span>
                    <span className="tag"><i className="fas fa-seedling"></i> Fertility Specialist</span>
                </div>

                <p className="description">Consultant at Sudha Surgical Multispeciality Hospital, Varanasi. Dedicated to
                    providing comprehensive care in high-risk pregnancy, gynae endoscopy, and fertility treatments.</p>

                <div className="hero-buttons">
                    <Link href="/book-online" className="btn-primary btn-glow">
                        <span>Book Consultation</span>
                        <i className="fas fa-arrow-right"></i>
                    </Link>
                    <Link href="#about" className="btn-secondary btn-outline-dynamic">
                        <span>Learn More</span>
                    </Link>
                </div>
            </div>

            <div className="hero-image-section">
                <div className="image-composition">
                    {/*  */}
                    <div className="glass-backdrop"></div>

                    <div className="main-image">
                        <Image src="/assets/dr_divya.jpeg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Dr. Divya Singh" priority />
                        <div className="image-gradient-overlay"></div>
                    </div>


                </div>
            </div>
        </div>
    </header>

    {/*  */}
    <section className="stats-bar">
        <div className="container stats-container">
            <div className="stat-item">
                <span className="stat-number" data-target="10">0</span><span className="stat-suffix">+</span>
                <p>Years Experience</p>
            </div>
            <div className="stat-divider"></div>

            <div className="stat-item">
                <span className="stat-number" data-target="5000">0</span><span className="stat-suffix">+</span>
                <p>Patients Treated</p>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
                <span className="stat-number" data-target="98">0</span><span className="stat-suffix">%</span>
                <p>Patient Satisfaction</p>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
                <span className="stat-number" data-target="2">0</span><span className="stat-suffix"></span>
                <p>National Awards</p>
            </div>
        </div>
    </section>

    {/*  */}
    <section className="about" id="about">
        <div className="container">
            <div className="about-layout">
                <div className="about-left reveal-left">
                    <span className="eyebrow-label">Who I Am</span>
                    <h2>A Doctor Committed to<br /><em>Women's Wellbeing</em></h2>
                    <p className="about-lead">With over a decade of clinical excellence, Dr. Divya Singh brings world-class
                        expertise in obstetrics, gynaecology, and fertility to the heart of Varanasi.</p>
                    <div className="about-highlights">
                        <div className="highlight-row">
                            <i className="fas fa-circle-check"></i>
                            <span>Consultant at Sudha Surgical Multispeciality Hospital, Varanasi</span>
                        </div>
                        <div className="highlight-row">
                            <i className="fas fa-circle-check"></i>
                            <span>Gynae Endoscopic Surgeon — minimally invasive procedures</span>
                        </div>
                        <div className="highlight-row">
                            <i className="fas fa-circle-check"></i>
                            <span>Presented at National & International Medical Conferences</span>
                        </div>
                        <div className="highlight-row">
                            <i className="fas fa-circle-check"></i>
                            <span>Fellowship in Reproductive Medicine, KIEL University, Germany</span>
                        </div>
                    </div>
                    <Link href="/book-online" className="btn-primary">Book a Consultation</Link>
                </div>

                <div className="about-right reveal-right"
                    style={{"display":"flex","flexDirection":"column","justifyContent":"center","alignItems":"center"} as React.CSSProperties}>
                    <div className="memberships-card">
                        <div className="memberships-header">
                            <i className="fas fa-id-badge"></i>
                            <h3>Life Member & Associations</h3>
                        </div>
                        <div className="membership-chips">
                            <span>IMA</span>
                            <span>FOGSI</span>
                            <span>MOGS</span>
                            <span>VOGS</span>
                            <span>IFS</span>
                            <span>IAGE</span>
                            <span>ISOPARB</span>
                            <span>ESI</span>
                        </div>
                        <div className="associate-tag">
                            <i className="fas fa-star"></i> Associate Member: AMASI
                        </div>
                    </div>
                    <div className="qual-card">
                        <div className="qual-icon"><i className="fas fa-graduation-cap"></i></div>
                        <div>
                            <h4>Academic Qualifications</h4>
                            <p>MBBS · MS · FMAS · D.MAS · FRM (KIEL, Germany)</p>
                        </div>
                    </div>

                    {/*  */}
                    <div className="about-video-thumb" id="openVideoModal" title="Watch: Meet Dr. Divya Singh">
                        <div className="avt-thumbnail">
                            <Image src="/assets/dr_divya.jpeg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Dr. Divya Singh - Meet the Doctor" />
                            <div className="avt-overlay">
                                <div className="avt-play-btn">
                                    <i className="fas fa-play"></i>
                                </div>
                            </div>
                        </div>
                        <div className="avt-info">
                            <span className="avt-label"><i className="fas fa-video"></i> Watch Video</span>
                            <p>Meet Dr. Divya Singh</p>
                            <span className="avt-duration">~60 sec introduction</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <div className="video-modal-overlay" id="videoModal">
        <div className="video-modal-box">
            <button className="video-modal-close" id="closeVideoModal" aria-label="Close video">
                <i className="fas fa-times"></i>
            </button>
            <div className="video-modal-inner">
                <iframe id="videoIframe" title="Dr. Divya Singh - Meet the Doctor" frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen>
                </iframe>
            </div>
            <p className="video-modal-caption"><i className="fas fa-user-md"></i> Dr. Divya Singh — Gynaecologist & Fertility
                Specialist, Varanasi</p>
        </div>
    </div>

    {/*  */}
    <section className="expertise" id="expertise">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Specializations</span>
                <h2>Area of Interest</h2>
                <div className="divider"></div>
                <p>Specialized treatments and compassionate care in various fields of women's health.</p>
            </div>
            <div className="expertise-grid">
                <div className="expertise-card">
                    <div className="icon-circle">
                        <i className="fas fa-baby"></i>
                    </div>
                    <h3>High Risk Pregnancy</h3>
                    <p>Expert care for complex pregnancies to ensure the safety of both mother and child.</p>
                </div>
                <div className="expertise-card">
                    <div className="icon-circle">
                        <i className="fas fa-x-ray"></i>
                    </div>
                    <h3>Gynae Endoscopy</h3>
                    <p>Advanced minimally invasive surgical procedures for faster recovery.</p>
                </div>
                <div className="expertise-card">
                    <div className="icon-circle">
                        <i className="fas fa-child"></i>
                    </div>
                    <h3>Adolescent Health</h3>
                    <p>Comprehensive care and counseling for health issues during adolescence.</p>
                </div>
                <div className="expertise-card">
                    <div className="icon-circle">
                        <i className="fas fa-female"></i>
                    </div>
                    <h3>PCOS Care & Menopause</h3>
                    <p>Specialized management of PCOS, hormonal imbalances, and menopausal transitions.</p>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <section className="process" id="process">
        <div className="container">

            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">How It Works</span>
                <h2>Consult Dr. Divya Online</h2>
                <div className="divider"></div>
                <p>Get expert women's health advice from home — in just 4 easy steps.</p>
            </div>

            <div className="process-steps">

                <div className="process-step reveal-up" style={{"--delay":"0.1s"} as React.CSSProperties}>
                    <div className="ps-icon">
                        <i className="fas fa-calendar-check"></i>
                    </div>
                    <div className="ps-num">01</div>
                    <h3>Book Appointment</h3>
                    <p>Pick a convenient date &amp; time slot from available online slots in seconds.</p>
                </div>

                <div className="ps-arrow"><i className="fas fa-chevron-right"></i></div>

                <div className="process-step reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                    <div className="ps-icon">
                        <i className="fas fa-lock"></i>
                    </div>
                    <div className="ps-num">02</div>
                    <h3>Secure Payment</h3>
                    <p>Pay securely via UPI, card, or net banking. Instant confirmation sent.</p>
                </div>

                <div className="ps-arrow"><i className="fas fa-chevron-right"></i></div>

                <div className="process-step reveal-up" style={{"--delay":"0.3s"} as React.CSSProperties}>
                    <div className="ps-icon">
                        <i className="fas fa-video"></i>
                    </div>
                    <div className="ps-num">03</div>
                    <h3>Video Consultation</h3>
                    <p>Join a private HD video call with Dr. Divya at your scheduled time.</p>
                </div>

                <div className="ps-arrow"><i className="fas fa-chevron-right"></i></div>

                <div className="process-step reveal-up" style={{"--delay":"0.4s"} as React.CSSProperties}>
                    <div className="ps-icon">
                        <i className="fas fa-file-medical"></i>
                    </div>
                    <div className="ps-num">04</div>
                    <h3>Get E-Prescription</h3>
                    <p>Receive your digital prescription on WhatsApp or Email instantly after.</p>
                </div>

            </div>

            <div className="process-cta-row reveal-up" style={{"--delay":"0.5s"} as React.CSSProperties}>
                <div className="process-checks">
                    <span><i className="fas fa-circle-check"></i> No travel required</span>
                    <span><i className="fas fa-circle-check"></i> Available 7 days a week</span>
                    <span><i className="fas fa-circle-check"></i> Reports upload supported</span>
                </div>
                <Link href="/book-online" className="btn-primary">Book Your Consultation <i
                        className="fas fa-arrow-right"></i></Link>
            </div>

        </div>
    </section>

    {/*  */}
    <BookingWizard />

    {/*  */}
    <section className="faq-section" id="faq">
        <div className="container faq-container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Common Questions</span>
                <h2>Frequently Asked Questions</h2>
                <div className="divider"></div>
                <p>Everything you need to know about consulting Dr. Divya online.</p>
            </div>

            <div className="faq-list">
                <div className="faq-item reveal-up" style={{"--delay":"0.1s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>How does the online video consultation work?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Once you book a slot and complete the payment, you will receive a secure video link via
                            WhatsApp and email. Simply click the link at your scheduled time to connect with Dr. Divya
                            directly from your phone or computer.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.15s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Is the digital prescription valid at physical pharmacies?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Yes, absolutely. The e-prescription provided after your consultation is completely valid and
                            accepted by all pharmacies and diagnostic centers across India.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>What is your refund and reschedule policy?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>You can reschedule your appointment up to 2 hours before the scheduled time at no extra cost.
                            If you need to cancel, full refunds are provided for cancellations made at least 12 hours in
                            advance.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.25s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Can I communicate with the doctor in Hindi?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Yes! Dr. Divya is fluent in both Hindi and English. You can discuss your health concerns
                            comfortably in the language you prefer.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.3s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Can I share my previous medical reports and scans?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Yes, you can easily upload your past medical reports, prescriptions, or ultrasound scans
                            through WhatsApp before your consultation so the doctor can review them in advance.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.35s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Is my personal health information kept private and secure?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>We prioritize your privacy. All video calls are end-to-end encrypted, and your medical
                            records and history are kept strictly confidential.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.4s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Do I need to download a specific app for the video call?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>No special app is required. The video link works directly in your web browser on your
                            smartphone, tablet, or laptop.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.45s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>What if my internet disconnects during the consultation?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Don't worry. If the call drops due to internet issues, we will try to reconnect immediately.
                            If the connection fails entirely, we will quickly arrange a phone call or reschedule your
                            slot.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.5s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>Can I consult online for pregnancy-related issues?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Yes, online consultations are great for routine pregnancy follow-ups, discussing symptoms,
                            and reviewing scan reports. However, physical emergencies require an immediate in-clinic
                            visit.</p>
                    </div>
                </div>

                <div className="faq-item reveal-up" style={{"--delay":"0.55s"} as React.CSSProperties}>
                    <button className="faq-question">
                        <span>How soon will I receive my e-prescription after the call?</span>
                        <i className="fas fa-chevron-down faq-icon"></i>
                    </button>
                    <div className="faq-answer">
                        <p>Your e-prescription and a summary of the doctor's advice will be sent to your WhatsApp and
                            registered email address within 15-30 minutes after the consultation ends.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <section className="testimonials" id="reviews">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Patient Stories</span>
                <h2>Trusted by Women</h2>
                <div className="divider"></div>
                <p>Read what our patients have to say about their online and in-clinic consultation experiences.</p>
            </div>

            <div className="testimonials-grid">
                {/*  */}
                <div className="testimonial-card reveal-up" style={{"--delay":"0.1s"} as React.CSSProperties}>
                    <i className="fas fa-quote-right quote-mark"></i>
                    <div className="stars">
                        <i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i
                            className="fas fa-star"></i><i className="fas fa-star"></i>
                    </div>
                    <p className="testimonial-text">"The online video consultation was a lifesaver. Dr. Divya was extremely
                        patient, listened to all my concerns, and explained the treatment clearly. Received the
                        prescription instantly on WhatsApp!"</p>
                    <div className="patient-info">
                        <div className="patient-avatar">ST</div>
                        <div className="patient-details">
                            <h4>Sneha T.</h4>
                            <span>Online Consultation</span>
                        </div>
                    </div>
                </div>

                {/*  */}
                <div className="testimonial-card reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                    <i className="fas fa-quote-right quote-mark"></i>
                    <div className="stars">
                        <i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i
                            className="fas fa-star"></i><i className="fas fa-star"></i>
                    </div>
                    <p className="testimonial-text">"I was skeptical about online consulting for PCOS, but Dr. Divya's
                        detailed guidance and caring approach changed my mind. The follow-ups are so convenient from
                        home."</p>
                    <div className="patient-info">
                        <div className="patient-avatar patient-avatar-2">AR</div>
                        <div className="patient-details">
                            <h4>Anjali R.</h4>
                            <span>PCOS Treatment</span>
                        </div>
                    </div>
                </div>

                {/*  */}
                <div className="testimonial-card reveal-up" style={{"--delay":"0.3s"} as React.CSSProperties}>
                    <i className="fas fa-quote-right quote-mark"></i>
                    <div className="stars">
                        <i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i
                            className="fas fa-star"></i><i className="fas fa-star"></i>
                    </div>
                    <p className="testimonial-text">"Very professional and empathetic. Booking an appointment was seamless,
                        and the secure payment process was hassle-free. Highly recommend for any gynecological issues."
                    </p>
                    <div className="patient-info">
                        <div className="patient-avatar patient-avatar-3">PM</div>
                        <div className="patient-details">
                            <h4>Priya M.</h4>
                            <span>Online Consultation</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <section className="awards" id="awards">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Recognition</span>
                <h2>Awards &amp; Achievements</h2>
                <div className="divider"></div>
            </div>
            <div className="awards-grid">
                <div className="award-card reveal-up" style={{"--delay":"0.1s"} as React.CSSProperties}>
                    <div className="award-ribbon"><i className="fas fa-trophy"></i></div>
                    <div className="award-body">
                        <span className="award-year">2026</span>
                        <h3>Aspiring Women Award</h3>
                        <p>by <strong>Hindustan Times</strong> — Recognizing outstanding women leaders in India.</p>
                    </div>
                </div>
                <div className="award-card reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                    <div className="award-ribbon"><i className="fas fa-medal"></i></div>
                    <div className="award-body">
                        <span className="award-year">2026</span>
                        <h3>City Women Icon Award</h3>
                        <p>Excellence in Healthcare &amp; Community Service in Varanasi.</p>
                    </div>
                </div>
                <div className="award-card award-card--quote reveal-up" style={{"--delay":"0.3s"} as React.CSSProperties}>
                    <i className="fas fa-quote-left quote-icon"></i>
                    <p>"Every woman deserves access to world-class healthcare — that's the mission I wake up for every
                        single day."</p>
                    <div className="quote-author">— Dr. Divya Singh</div>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <section className="instagram-section">
        <span className="eyebrow-label">@dr.divya.singh__</span>
        <h2>Discover us on Instagram</h2>

        <div className="marquee-wrapper">
            <div className="reels-track">
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DYm8t0Fxtqx/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel1.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 1" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>Pregnancy Diet Tips</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DY4UxL9xd_y/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel2.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 2" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>PCOS Myths Busted</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DZZMIjbxsaM/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel1.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 3" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>When to see a doctor</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DZsfxgLSaHC/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel2.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 4" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>Healthy Habits for Women</h3>
                        </div>
                    </div>
                </a>

                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DZu88qTyTjt/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel5.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 5" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>Pregnancy Diet Tips</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DaVouX-ytMV/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel6.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 6" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>PCOS Myths Busted</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DakUrl8Kbwd/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel5.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 7" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>When to see a doctor</h3>
                        </div>
                    </div>
                </a>
                {/*  */}
                <a href="https://www.instagram.com/dr.divya.singh__/reel/DapAOkryO2V/" target="_blank"
                    className="reel-card">
                    <Image src="/images/reel6.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Instagram Video Thumbnail 8" />
                    <div className="reel-overlay">
                        <div className="play-button"><i className="fas fa-play"></i></div>
                        <div className="reel-text">
                            <span className="tag">Instagram Post</span>
                            <h3>Healthy Habits for Women</h3>
                        </div>
                    </div>
                </a>
            </div>
        </div>

        <a href="https://instagram.com/" className="instagram-btn" target="_blank" rel="noopener noreferrer">
            Follow @drdivyasingh &rarr;
        </a>
    </section>

    {/*  */}
    <section className="blog-section" id="blog">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Health &amp; Wellness</span>
                <h2>Health Tips &amp; Insights</h2>
                <div className="divider"></div>
                <p>Expert guidance on PCOS, pregnancy care, fertility and women's wellness — by Dr. Divya Singh.</p>
            </div>

            <div className="blog-grid">

                {healthTips.length > 0 ? (
                  healthTips.map((tip, i) => (
                    <Link
                      key={tip._id}
                      href={`/blog/${tip.slug}`}
                      className="blog-card reveal-up"
                      style={{ '--delay': `${0.1 * (i + 1)}s` } as React.CSSProperties}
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
                  ))
                ) : (
                  <>
                    {/*  */}
                    <Link href="#" className="blog-card reveal-up" style={{"--delay":"0.1s"} as React.CSSProperties}>
                        <div className="blog-card-img">
                            <Image src="/images/reel1.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Pregnancy Care" />
                            <span className="blog-card-tag">Pregnancy</span>
                        </div>
                        <div className="blog-card-body">
                            <span className="blog-card-date"><i className="far fa-calendar-alt"></i> July 10, 2026 &nbsp;·&nbsp; 5
                                min read</span>
                            <h3>Essential Diet Tips for a Healthy First Trimester</h3>
                            <p>Discover the superfoods and vital nutrients needed during the crucial first three months of
                                pregnancy.</p>
                            <span className="blog-card-link">Read Article <i className="fas fa-arrow-right"></i></span>
                        </div>
                    </Link>

                    {/*  */}
                    <Link href="#" className="blog-card reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                        <div className="blog-card-img">
                            <Image src="/images/reel2.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="PCOS" />
                            <span className="blog-card-tag">PCOS</span>
                        </div>
                        <div className="blog-card-body">
                            <span className="blog-card-date"><i className="far fa-calendar-alt"></i> June 24, 2026 &nbsp;·&nbsp; 4
                                min read</span>
                            <h3>Managing PCOS: Lifestyle Changes That Actually Work</h3>
                            <p>Learn how diet, stress management and exercise help control PCOS symptoms effectively.</p>
                            <span className="blog-card-link">Read Article <i className="fas fa-arrow-right"></i></span>
                        </div>
                    </Link>

                    {/*  */}
                    <Link href="#" className="blog-card reveal-up" style={{"--delay":"0.3s"} as React.CSSProperties}>
                        <div className="blog-card-img">
                            <Image src="/images/reel5.jpg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Menopause" />
                            <span className="blog-card-tag">Wellness</span>
                        </div>
                        <div className="blog-card-body">
                            <span className="blog-card-date"><i className="far fa-calendar-alt"></i> June 15, 2026 &nbsp;·&nbsp; 4
                                min read</span>
                            <h3>5 Signs You Shouldn't Ignore During Menopause</h3>
                            <p>Understanding what's normal during the transition and when to consult a specialist.</p>
                            <span className="blog-card-link">Read Article <i className="fas fa-arrow-right"></i></span>
                        </div>
                    </Link>
                  </>
                )}

            </div>{/*  */}

            <div className="text-center reveal-up" style={{"--delay":"0.4s","marginTop":"44px"} as React.CSSProperties}>
                <Link href="/blog" className="btn-outline">View All Articles</Link>
            </div>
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
