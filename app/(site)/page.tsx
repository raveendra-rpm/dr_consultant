import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, websiteSchema } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';

export const metadata: Metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
});

import Script from 'next/script';
import { BLOG_PAGE_SIZE, getBlogArticles } from '@/lib/blogArticles';
import { getPublicInstagramSection } from '@/lib/instagramPosts';
import BookingWizard from '@/components/BookingWizard';
import DoctorVideo from '@/components/DoctorVideo';
import HomepageRibbon from '@/components/HomepageRibbon';
import ConsultationFaq from '@/components/ConsultationFaq';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import BlogCard from '@/components/BlogCard';
import cityWomenIconAward from '@/public/images/awards_divyasingh.jpeg';

export const revalidate = 300;

export default async function Page() {
  const [healthTips, instagram] = await Promise.all([
    getBlogArticles(BLOG_PAGE_SIZE),
    getPublicInstagramSection(),
  ]);

  return (
    <>
      <JsonLd data={websiteSchema()} />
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

                <h1 className="hero-title">
                    <span className="hero-title-part">Dr. Divya</span>{' '}
                    <span className="hero-title-part highlight-text">Singh</span>
                </h1>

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
    <section className="about" id="about" aria-labelledby="about-title">
        <div className="container">
            <div className="about-layout">
                <div className="about-left reveal-left">
                    <span className="eyebrow-label">Who I Am</span>
                    <h2 className="about-title" id="about-title">
                        A Doctor Committed to <span>Women’s Wellbeing</span>
                    </h2>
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

                    <DoctorVideo videoUrl={process.env.DOCTOR_VIDEO_EMBED_URL?.trim()} />
                </div>
            </div>
        </div>
    </section>

    <HomepageRibbon />

    <section className="expertise" id="expertise" aria-labelledby="expertise-title">
        <div className="expertise-grid">
            <div className="expertise-intro">
                <span className="eyebrow-label">Specializations</span>
                <h2 id="expertise-title">Area of Interest</h2>
                <p>Specialized treatments and compassionate care in various fields of women's health.</p>
            </div>

            <article className="expertise-card expertise-card--pregnancy">
                <span className="expertise-icon" aria-hidden="true"><i className="fas fa-baby" /></span>
                <div className="expertise-copy">
                    <h3>High Risk Pregnancy</h3>
                    <p>Expert care for complex pregnancies to ensure the safety of both mother and child.</p>
                </div>
            </article>

            <article className="expertise-card expertise-card--endoscopy">
                <span className="expertise-icon" aria-hidden="true"><i className="fas fa-x-ray" /></span>
                <div className="expertise-copy">
                    <h3>Gynae Endoscopy</h3>
                    <p>Advanced minimally invasive surgical procedures for faster recovery.</p>
                </div>
            </article>

            <article className="expertise-card expertise-card--adolescent">
                <Image
                    className="expertise-portrait"
                    src="/images/health.jpg"
                    alt=""
                    fill
                    sizes="(max-width: 580px) 90vw, (max-width: 960px) 45vw, 280px"
                />
                <span className="expertise-icon" aria-hidden="true"><i className="fas fa-child" /></span>
                <div className="expertise-copy">
                    <h3>Adolescent Health</h3>
                    <p>Comprehensive care and counseling for health issues during adolescence.</p>
                </div>
            </article>

            <article className="expertise-card expertise-card--hormonal">
                <span className="expertise-icon" aria-hidden="true"><i className="fas fa-female" /></span>
                <div className="expertise-copy">
                    <h3>PCOS Care &amp; Menopause</h3>
                    <p>Specialized management of PCOS, hormonal imbalances, and menopausal transitions.</p>
                </div>
            </article>
        </div>
    </section>

    <section className="process" id="process" aria-labelledby="process-title">
        <header className="process-header">
            <div>
                <span className="eyebrow-label">How It Works</span>
                <h2 id="process-title">Consult Dr. Divya Online</h2>
                <p>Get expert women's health advice from home — in just 4 easy steps.</p>
            </div>
            <Link href="/book-online" className="btn-primary process-cta">
                Book Your Consultation <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
        </header>

        <ol className="process-steps" role="list">
            <li className="process-step">
                <div className="process-step-top" aria-hidden="true">
                    <i className="fas fa-calendar-check" />
                    <span>01</span>
                </div>
                <h3>Book Appointment</h3>
                <p>Pick a convenient date &amp; time slot from available online slots in seconds.</p>
            </li>
            <li className="process-step">
                <div className="process-step-top" aria-hidden="true">
                    <i className="fas fa-lock" />
                    <span>02</span>
                </div>
                <h3>Secure Payment</h3>
                <p>Pay securely via UPI, card, or net banking. Instant confirmation sent.</p>
            </li>
            <li className="process-step">
                <div className="process-step-top" aria-hidden="true">
                    <i className="fas fa-video" />
                    <span>03</span>
                </div>
                <h3>Video Consultation</h3>
                <p>Join a private HD video call with Dr. Divya at your scheduled time.</p>
            </li>
            <li className="process-step">
                <div className="process-step-top" aria-hidden="true">
                    <i className="fas fa-file-medical" />
                    <span>04</span>
                </div>
                <h3>Get E-Prescription</h3>
                <p>Receive your digital prescription on WhatsApp or Email instantly after.</p>
            </li>
        </ol>

        <ul className="process-checks" role="list">
            <li><i className="fas fa-circle-check" aria-hidden="true" /> No travel required</li>
            <li><i className="fas fa-circle-check" aria-hidden="true" /> Available 7 days a week</li>
            <li><i className="fas fa-circle-check" aria-hidden="true" /> Reports upload supported</li>
        </ul>
    </section>

    {/*  */}
    <BookingWizard />

    {/*  */}
    <ConsultationFaq />

    {/*  */}
    <section className="testimonials" id="reviews">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Patient Stories</span>
                <h2>Trusted by Women</h2>
                <div className="divider"></div>
                <p>Read what our patients have to say about their online and in-clinic consultation experiences.</p>
            </div>

            <TestimonialCarousel>
                {/*  */}
                <div className="testimonial-card">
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
                <div className="testimonial-card">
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
                <div className="testimonial-card">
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
            </TestimonialCarousel>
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
                    <Image
                        src={cityWomenIconAward}
                        className="award-photo"
                        alt="City Women Icon Award plaque presented to Dr. Divya Singh"
                        sizes="(max-width: 768px) 90vw, (max-width: 1200px) 30vw, 350px"
                    />
                    <div className="award-body">
                        <span className="award-year">2026</span>
                        <h3>City Women Icon Award</h3>
                        <p>Excellence in Healthcare &amp; Community Service in Varanasi.</p>
                    </div>
                </div>
                <div className="award-card reveal-up" style={{"--delay":"0.2s"} as React.CSSProperties}>
                    <div
                        className="award-ribbon"
                        style={{ aspectRatio: `${cityWomenIconAward.width} / ${cityWomenIconAward.height}` }}
                        aria-hidden="true"
                    >
                        <i className="fas fa-trophy"></i>
                    </div>
                    <div className="award-body">
                        <span className="award-year">2026</span>
                        <h3>Aspiring Women Award</h3>
                        <p>by <strong>Hindustan Times</strong> — Recognizing outstanding women leaders in India.</p>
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
    <section className="instagram-section" id="instagram" aria-labelledby="instagram-title">
        <span className="eyebrow-label">{instagram.settings.handle}</span>
        <h2 id="instagram-title">Discover us on Instagram</h2>

        {instagram.posts.length > 0 && (
            <div className="instagram-grid">
                {instagram.posts.map((post) => (
                    <a
                        key={post._id}
                        className="instagram-post"
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${post.title} on Instagram (opens in a new tab)`}
                    >
                        {post.thumbnail ? (
                            <Image
                                src={post.thumbnail}
                                fill
                                sizes="(max-width: 768px) 46vw, (max-width: 1040px) 23vw, 300px"
                                alt={post.title}
                                unoptimized={post.thumbnail.startsWith('/images/uploads/')}
                            />
                        ) : (
                            <span className="instagram-post-fallback">
                                <i className="fab fa-instagram" aria-hidden="true" />
                                <span>{post.title}</span>
                            </span>
                        )}
                        <span className="instagram-reel-icon" aria-hidden="true"><i className="fas fa-play" /></span>
                    </a>
                ))}
            </div>
        )}

        <a href={instagram.settings.profileUrl} className="instagram-btn" target="_blank" rel="noopener noreferrer">
            Follow {instagram.settings.handle} &rarr;
        </a>
    </section>

    {/*  */}
    <section className="blog-section" id="blog">
        <div className="container">
            <div className="section-title text-center reveal-up">
                <span className="eyebrow-label">Health &amp; Wellness</span>
                <h2>Health Tips &amp; Insights</h2>
                <div className="divider"></div>
                <p>Read about PCOS, pregnancy care, fertility and women’s wellness at Dr. Divya Singh’s clinic.</p>
            </div>

            <div className="blog-grid">
                {healthTips.map((article) => <BlogCard key={article.slug} article={article} />)}
            </div>

            <div className="text-center reveal-up" style={{"--delay":"0.4s","marginTop":"44px"} as React.CSSProperties}>
                <Link href="/blog" className="btn-outline">View All Articles</Link>
            </div>
        </div>
    </section>



    {/*  */}

    

    {/*  */}
    <a href={CLINIC_WHATSAPP_URL} className="floating-whatsapp" target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp">
        <i className="fab fa-whatsapp"></i>
    </a>

    
    
    

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
