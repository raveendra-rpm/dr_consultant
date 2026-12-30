import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import type { Metadata } from 'next';
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, websiteSchema } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';
import { BLOG_PAGE_SIZE, getBlogArticles } from '@/lib/blogArticles';
import { getPublicInstagramSection } from '@/lib/instagramPosts';
import { getPublicSiteSettings } from '@/lib/siteSettings';
import BookingWizard from '@/components/BookingWizard';
import DoctorVideo from '@/components/DoctorVideo';
import HomepageRibbon from '@/components/HomepageRibbon';
import ExpertiseSection from '@/components/ExpertiseSection';
import ConsultationFaq from '@/components/ConsultationFaq';
import TestimonialCarousel from '@/components/TestimonialCarousel';
import BlogCard from '@/components/BlogCard';
import { T } from '@/components/LanguageProvider';
import cityWomenIconAward from '@/public/images/awards_divyasingh.jpeg';

export const metadata: Metadata = pageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
});

export const revalidate = 300;

export default async function Page() {
  const [healthTips, instagram, siteSettings] = await Promise.all([
    getBlogArticles(BLOG_PAGE_SIZE),
    getPublicInstagramSection(),
    getPublicSiteSettings(),
  ]);

  return (
    <>
      <JsonLd data={websiteSchema()} />

      <header className="hero" id="home">
        <div className="hero-bg">
          <div className="bg-shape shape-1"></div>
          <div className="bg-shape shape-2"></div>
          <div className="bg-shape shape-3"></div>
          <div className="bg-pattern"></div>
        </div>

        <div className="container hero-container">
          <div className="hero-content">
            <div className="subtitle-badge">
              <p className="subtitle">
                <T
                  en="Compassionate Care for Women"
                  hi="महिलाओं के स्वास्थ्य की संवेदनशील देखभाल"
                />
              </p>
            </div>

            <h1 className="hero-title notranslate" translate="no">
              <T
                en={
                  <>
                    <span className="hero-title-part">Dr. Divya</span>{' '}
                    <span className="hero-title-part highlight-text">Singh</span>
                  </>
                }
                hi={
                  <>
                    <span className="hero-title-part">डॉ. दिव्या</span>{' '}
                    <span className="hero-title-part highlight-text">सिंह</span>
                  </>
                }
              />
            </h1>

            <p className="qualifications notranslate" translate="no">
              MBBS, MS, FMAS, D.MAS, FRM (KIEL, Germany)
            </p>

            <div className="hero-tags">
              <span className="tag">
                <i className="fas fa-hand-holding-medical"></i>{' '}
                <T en="Obstetrician" hi="प्रसूति विशेषज्ञ" />
              </span>
              <span className="tag">
                <i className="fas fa-venus"></i>{' '}
                <T en="Gynaecologist" hi="स्त्री रोग विशेषज्ञ" />
              </span>
              <span className="tag">
                <i className="fas fa-seedling"></i>{' '}
                <T en="Fertility Specialist" hi="फर्टिलिटी विशेषज्ञ" />
              </span>
            </div>

            <p className="description">
              <T
                en="Consultant at Sudha Surgical Multispeciality Hospital, Varanasi. Dedicated to providing comprehensive care in high-risk pregnancy, gynae endoscopy, and fertility treatments."
                hi="सुधा सर्जिकल मल्टीस्पेशलिटी हॉस्पिटल, वाराणसी में सलाहकार। हाई-रिस्क प्रेग्नेंसी, गायनी एंडोस्कोपी (दूरबीन सर्जरी) और फर्टिलिटी इलाज में संपूर्ण एवं भरोसेमंद देखभाल के लिए समर्पित।"
              />
            </p>

            <div className="hero-buttons">
              <Link href="/book-online" className="btn-primary btn-glow">
                <span>
                  <T en="Book Consultation" hi="परामर्श बुक करें" />
                </span>
                <i className="fas fa-arrow-right"></i>
              </Link>
              <Link href="#about" className="btn-secondary btn-outline-dynamic">
                <span>
                  <T en="Learn More" hi="और जानें" />
                </span>
              </Link>
            </div>
          </div>

          <div className="hero-image-section">
            <div className="image-composition">
              <div className="glass-backdrop"></div>
              <div className="main-image">
                <Image
                  src={siteSettings.heroImage}
                  width={800}
                  height={800}
                  style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
                  alt="Dr. Divya Singh"
                  unoptimized={
                    siteSettings.heroImage.startsWith('/images/uploads/') ||
                    siteSettings.heroImage.startsWith('data:')
                  }
                  priority
                />
                <div className="image-gradient-overlay"></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="stats-bar">
        <div className="container stats-container">
          <div className="stat-item">
            <span className="stat-number notranslate" translate="no" data-target="5">0</span>
            <span className="stat-suffix notranslate" translate="no">+</span>
            <p>
              <T en="Years Experience" hi="वर्षों का अनुभव" />
            </p>
          </div>
          <div className="stat-divider"></div>

          <div className="stat-item">
            <span className="stat-number notranslate" translate="no" data-target="250">0</span>
            <span className="stat-suffix notranslate" translate="no">+</span>
            <p>
              <T en="Patients Treated" hi="मरीज़ों का उपचार" />
            </p>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-number notranslate" translate="no" data-target="98">0</span>
            <span className="stat-suffix notranslate" translate="no">%</span>
            <p>
              <T en="Patient Satisfaction" hi="मरीज़ों की संतुष्टि" />
            </p>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-number notranslate" translate="no" data-target="2">0</span>
            <span className="stat-suffix"></span>
            <p>
              <T en="National Awards" hi="राष्ट्रीय सम्मान" />
            </p>
          </div>
        </div>
      </section>

      <section className="about" id="about" aria-labelledby="about-title">
        <div className="container">
          <div className="about-layout">
            <div className="about-left reveal-left">
              <span className="eyebrow-label">
                <T en="Who I Am" hi="डॉक्टर का परिचय" />
              </span>
              <h2 className="about-title" id="about-title">
                <T
                  en={
                    <>
                      A Doctor Committed to <span>Women’s Wellbeing</span>
                    </>
                  }
                  hi={
                    <>
                      महिलाओं के संपूर्ण स्वास्थ्य के लिए <span>समर्पित डॉक्टर</span>
                    </>
                  }
                />
              </h2>
              <p className="about-lead">
                <T
                  en="With years of clinical excellence, Dr. Divya Singh brings world-class expertise in obstetrics, gynaecology, and fertility to the heart of Varanasi."
                  hi="वर्षों के क्लिनिकल अनुभव के साथ, डॉ. दिव्या सिंह वाराणसी में प्रसूति, स्त्री रोग और फर्टिलिटी की आधुनिक एवं विश्वस्तरीय चिकित्सा सेवाएं प्रदान कर रही हैं।"
                />
              </p>
              <div className="about-highlights">
                <div className="highlight-row">
                  <i className="fas fa-circle-check"></i>
                  <span>
                    <T
                      en="Consultant at Sudha Surgical Multispeciality Hospital, Varanasi"
                      hi="सुधा सर्जिकल मल्टीस्पेशलिटी हॉस्पिटल, वाराणसी में विशेषज्ञ सलाहकार"
                    />
                  </span>
                </div>
                <div className="highlight-row">
                  <i className="fas fa-circle-check"></i>
                  <span>
                    <T
                      en="Gynae Endoscopic Surgeon — minimally invasive procedures"
                      hi="गायनी एंडोस्कोपिक सर्जन — दूरबीन विधि द्वारा कम दर्द व तेज़ रिकवरी वाली सर्जरी"
                    />
                  </span>
                </div>
                <div className="highlight-row">
                  <i className="fas fa-circle-check"></i>
                  <span>
                    <T
                      en="Presented at National & International Medical Conferences"
                      hi="राष्ट्रीय एवं अंतर्राष्ट्रीय मेडिकल कॉन्फ्रेंस में शोध-पत्र प्रस्तुत"
                    />
                  </span>
                </div>
                <div className="highlight-row">
                  <i className="fas fa-circle-check"></i>
                  <span>
                    <T
                      en="Fellowship in Reproductive Medicine, KIEL University, Germany"
                      hi="कील यूनिवर्सिटी, जर्मनी से रिप्रोडक्टिव मेडिसिन (फर्टिलिटी) में फेलोशिप"
                    />
                  </span>
                </div>
              </div>
              <Link href="/book-online" className="btn-primary">
                <T en="Book a Consultation" hi="अपॉइंटमेंट बुक करें" />
              </Link>
            </div>

            <div
              className="about-right reveal-right"
              style={
                {
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                } as React.CSSProperties
              }
            >
              <div className="memberships-card">
                <div className="memberships-header">
                  <i className="fas fa-id-badge"></i>
                  <h3>
                    <T en="Life Member & Associations" hi="आजीवन सदस्यता एवं मेडिकल संस्थाएं" />
                  </h3>
                </div>
                <div className="membership-chips notranslate" translate="no">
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
                  <i className="fas fa-star"></i>{' '}
                  <T en="Associate Member: AMASI" hi="एसोसिएट सदस्य: AMASI" />
                </div>
              </div>
              <div className="qual-card">
                <div className="qual-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                <div>
                  <h4>
                    <T en="Academic Qualifications" hi="शैक्षणिक योग्यताएं" />
                  </h4>
                  <p className="notranslate" translate="no">
                    MBBS · MS · FMAS · D.MAS · FRM (KIEL, Germany)
                  </p>
                </div>
              </div>

              <DoctorVideo videoUrl={siteSettings.doctorVideoUrl || undefined} />
            </div>
          </div>
        </div>
      </section>

      <HomepageRibbon />

      <ExpertiseSection />

      <section className="process" id="process" aria-labelledby="process-title">
        <header className="process-header">
          <div>
            <span className="eyebrow-label">
              <T en="How It Works" hi="आसान प्रक्रिया" />
            </span>
            <h2 id="process-title">
              <T en="Consult Dr. Divya Online" hi="घर बैठे डॉ. दिव्या से ऑनलाइन परामर्श लें" />
            </h2>
            <p>
              <T
                en="Get expert women's health advice from home — in just 4 easy steps."
                hi="सिर्फ 4 आसान चरणों में घर बैठे महिला स्वास्थ्य पर विशेषज्ञ सलाह पाएं।"
              />
            </p>
          </div>
          <Link href="/book-online" className="btn-primary process-cta">
            <T en="Book Your Consultation" hi="ऑनलाइन स्लॉट बुक करें" />{' '}
            <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </header>

        <ol className="process-steps" role="list">
          <li className="process-step">
            <div className="process-step-top" aria-hidden="true">
              <i className="fas fa-calendar-check" />
              <span className="notranslate" translate="no">01</span>
            </div>
            <h3>
              <T en="Book Appointment" hi="अपॉइंटमेंट चुनें" />
            </h3>
            <p>
              <T
                en="Pick a convenient date & time slot from available online slots in seconds."
                hi="उपलब्ध ऑनलाइन स्लॉट्स में से अपनी सुविधा अनुसार तारीख और समय चुनें।"
              />
            </p>
          </li>
          <li className="process-step">
            <div className="process-step-top" aria-hidden="true">
              <i className="fas fa-lock" />
              <span className="notranslate" translate="no">02</span>
            </div>
            <h3>
              <T en="Secure Payment" hi="सुरक्षित बुकिंग" />
            </h3>
            <p>
              <T
                en="Pay securely via UPI, card, or net banking. Instant confirmation sent."
                hi="सुरक्षित रूप से अपनी बुकिंग कन्फर्म करें और तुरंत अपॉइंटमेंट विवरण पाएं।"
              />
            </p>
          </li>
          <li className="process-step">
            <div className="process-step-top" aria-hidden="true">
              <i className="fas fa-video" />
              <span className="notranslate" translate="no">03</span>
            </div>
            <h3>
              <T en="Video Consultation" hi="वीडियो कॉल पर सलाह" />
            </h3>
            <p>
              <T
                en="Join a private HD video call with Dr. Divya at your scheduled time."
                hi="तय समय पर डॉ. दिव्या के साथ प्राइवेट वीडियो कॉल पर आराम से बात करें।"
              />
            </p>
          </li>
          <li className="process-step">
            <div className="process-step-top" aria-hidden="true">
              <i className="fas fa-file-medical" />
              <span className="notranslate" translate="no">04</span>
            </div>
            <h3>
              <T en="Get E-Prescription" hi="ई-प्रिस्क्रिप्शन पाएं" />
            </h3>
            <p>
              <T
                en="Receive your digital prescription on WhatsApp or Email instantly after."
                hi="परामर्श के तुरंत बाद WhatsApp या ईमेल पर अपनी दवाइयों का पर्चा प्राप्त करें।"
              />
            </p>
          </li>
        </ol>

        <ul className="process-checks" role="list">
          <li>
            <i className="fas fa-circle-check" aria-hidden="true" />{' '}
            <T en="No travel required" hi="कहीं आने-जाने की ज़रूरत नहीं" />
          </li>
          <li>
            <i className="fas fa-circle-check" aria-hidden="true" />{' '}
            <T en="Available 7 days a week" hi="हफ़्ते के सातों दिन उपलब्ध" />
          </li>
          <li>
            <i className="fas fa-circle-check" aria-hidden="true" />{' '}
            <T en="Reports upload supported" hi="पुरानी रिपोर्ट्स साझा करने की सुविधा" />
          </li>
        </ul>
      </section>

      <BookingWizard />

      <ConsultationFaq />

      <section className="testimonials" id="reviews">
        <div className="container">
          <div className="section-title text-center reveal-up">
            <span className="eyebrow-label">
              <T en="Trusted by Women" hi="महिलाओं का भरोसा" />
            </span>
            <h2>
              <T en="Patient Stories" hi="मरीज़ों के अनुभव" />
            </h2>
            <p>
              <T
                en="Read what our patients have to say about their online and in-clinic consultation experiences."
                hi="ऑनलाइन और क्लिनिक परामर्श के बारे में हमारे मरीज़ों के वास्तविक अनुभव पढ़ें।"
              />
            </p>
          </div>

          <TestimonialCarousel>
            <div className="testimonial-card">
              <i className="fas fa-quote-right quote-mark"></i>
              <div className="stars">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
              <p className="testimonial-text">
                <T
                  en={`"The online video consultation was a lifesaver. Dr. Divya was extremely patient, listened to all my concerns, and explained the treatment clearly. Received the prescription instantly on WhatsApp!"`}
                  hi={`"ऑनलाइन वीडियो परामर्श मेरे लिए बहुत मददगार रहा। डॉ. दिव्या ने बड़े धैर्य से मेरी सारी समस्याएं सुनीं और इलाज को बहुत आसान भाषा में समझाया। कॉल के तुरंत बाद WhatsApp पर पर्चा मिल गया!"`}
                />
              </p>
              <div className="patient-info">
                <div className="patient-avatar notranslate" translate="no">ST</div>
                <div className="patient-details">
                  <h4>
                    <T en="Sneha T." hi="स्नेहा टी." />
                  </h4>
                  <span>
                    <T en="Online Consultation" hi="ऑनलाइन परामर्श" />
                  </span>
                </div>
              </div>
            </div>

            <div className="testimonial-card">
              <i className="fas fa-quote-right quote-mark"></i>
              <div className="stars">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
              <p className="testimonial-text">
                <T
                  en={`"I was skeptical about online consulting for PCOS, but Dr. Divya's detailed guidance and caring approach changed my mind. The follow-ups are so convenient from home."`}
                  hi={`"PCOS के लिए ऑनलाइन सलाह लेने में पहले मुझे झिझक थी, लेकिन डॉ. दिव्या के स्नेहपूर्ण व्यवहार और विस्तृत मार्गदर्शन से मुझे बहुत राहत मिली। घर बैठे फॉलो-अप लेना बेहद आसान है।"`}
                />
              </p>
              <div className="patient-info">
                <div className="patient-avatar patient-avatar-2 notranslate" translate="no">AR</div>
                <div className="patient-details">
                  <h4>
                    <T en="Anjali R." hi="अंजलि आर." />
                  </h4>
                  <span>
                    <T en="PCOS Treatment" hi="PCOS उपचार" />
                  </span>
                </div>
              </div>
            </div>
          </TestimonialCarousel>
        </div>
      </section>

      <section className="awards" id="awards">
        <div className="container">
          <div className="section-title text-center reveal-up">
            <span className="eyebrow-label">
              <T en="Recognition" hi="उपलब्धियां" />
            </span>
            <h2>
              <T en="Awards & Achievements" hi="सम्मान एवं पुरस्कार" />
            </h2>
          </div>
          <div className="awards-grid">
            <div className="award-card reveal-up" style={{ '--delay': '0.1s' } as React.CSSProperties}>
              <Image
                src={cityWomenIconAward}
                className="award-photo"
                alt="City Women Icon Award plaque presented to Dr. Divya Singh"
                sizes="(max-width: 768px) 90vw, (max-width: 1200px) 30vw, 350px"
              />
              <div className="award-body">
                <span className="award-year notranslate" translate="no">2026</span>
                <h3>
                  <T en="City Women Icon Award" hi="सिटी वुमन आइकन अवॉर्ड" />
                </h3>
                <p>
                  <T
                    en="Excellence in Healthcare & Community Service in Varanasi."
                    hi="वाराणसी में उत्कृष्ट स्वास्थ्य सेवा एवं समाज सेवा के लिए सम्मानित।"
                  />
                </p>
              </div>
            </div>
            <div className="award-card reveal-up" style={{ '--delay': '0.2s' } as React.CSSProperties}>
              <div
                className="award-ribbon"
                style={{ aspectRatio: `${cityWomenIconAward.width} / ${cityWomenIconAward.height}` }}
                aria-hidden="true"
              >
                <i className="fas fa-trophy"></i>
              </div>
              <div className="award-body">
                <span className="award-year notranslate" translate="no">2026</span>
                <h3>
                  <T en="Aspiring Women Award" hi="एस्पायरिंग वुमन अवॉर्ड" />
                </h3>
                <p>
                  <T
                    en={
                      <>
                        by <strong>Hindustan Times</strong> — Recognizing outstanding women leaders in India.
                      </>
                    }
                    hi={
                      <>
                        <strong>हिंदुस्तान टाइम्स</strong> द्वारा — चिकित्सा क्षेत्र में उत्कृष्ट योगदान के लिए सम्मानित।
                      </>
                    }
                  />
                </p>
              </div>
            </div>
            <div className="award-card award-card--quote reveal-up" style={{ '--delay': '0.3s' } as React.CSSProperties}>
              <i className="fas fa-quote-left quote-icon"></i>
              <p>
                <T
                  en={`"Every woman deserves access to world-class healthcare — that's the mission I wake up for every single day."`}
                  hi={`"हर महिला को बेहतर और विश्वस्तरीय स्वास्थ्य सेवा मिलने का अधिकार है — यही मेरा हर दिन का संकल्प है।"`}
                />
              </p>
              <div className="quote-author">
                <T en="— Dr. Divya Singh" hi="— डॉ. दिव्या सिंह" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="instagram-section" id="instagram" aria-labelledby="instagram-title">
        <h2 id="instagram-title">
          <T en="Discover us on Instagram" hi="इंस्टाग्राम पर हमसे जुड़ें" />
        </h2>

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
                <span className="instagram-reel-icon" aria-hidden="true">
                  <i className="fas fa-play" />
                </span>
              </a>
            ))}
          </div>
        )}

        <a href={instagram.settings.profileUrl} className="instagram-btn" target="_blank" rel="noopener noreferrer">
          <i className="fab fa-instagram" aria-hidden="true" />
          <span>
            <T en="Follow" hi="फॉलो करें" />{' '}
            <span className="notranslate" translate="no">{instagram.settings.handle}</span>
          </span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </section>

      <section className="blog-section" id="blog">
        <div className="container">
          <div className="section-title text-center reveal-up">
            <span className="eyebrow-label">
              <T en="Health & Wellness" hi="स्वास्थ्य एवं देखभाल" />
            </span>
            <h2>
              <T en="Health Tips & Insights" hi="स्वास्थ्य सुझाव एवं ब्लॉग" />
            </h2>
            <p>
              <T
                en="Read about PCOS, pregnancy care, fertility and women’s wellness at Dr. Divya Singh’s clinic."
                hi="डॉ. दिव्या सिंह के क्लिनिक से PCOS, गर्भावस्था देखभाल, फर्टिलिटी और महिला स्वास्थ्य पर उपयोगी लेख पढ़ें।"
              />
            </p>
          </div>

          <div className="blog-grid">
            {healthTips.map((article) => (
              <BlogCard key={article.slug} article={article} />
            ))}
          </div>

          <div className="text-center reveal-up" style={{ '--delay': '0.4s', marginTop: '44px' } as React.CSSProperties}>
            <Link href="/blog" className="btn-outline">
              <T en="View All Articles" hi="सभी लेख पढ़ें" />
            </Link>
          </div>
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
