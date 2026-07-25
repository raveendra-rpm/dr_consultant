import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Special Campaign | Dr. Divya Singh",
  description: "Special health campaign by Dr. Divya Singh.",
  openGraph: {
    title: "Special Campaign | Dr. Divya Singh",
    description: "Special health campaign by Dr. Divya Singh.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Special Campaign | Dr. Divya Singh",
    description: "Special health campaign by Dr. Divya Singh.",
  }
};

import Script from 'next/script';

export default function Page() {
  return (
    <>

    {/*  */}
    <div className="hero">
        <div className="wrap">
            <div className="eyebrow">
                <span className="live-dot"></span>
                Community Health Initiative
            </div>
            <h1>Free <em>Women's Health</em> Awareness Camp</h1>
            <p className="sub">A free community initiative by Dr. Divya Singh to spread awareness about women's health,
                early detection, and preventive care — open to all women and families.</p>

            <div className="badge-row">
                <div className="badge-pill">
                    <svg viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>20 July 2026</span>
                </div>
                <div className="badge-pill">
                    <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <span>10:00 AM – 1:00 PM</span>
                </div>
                <div className="badge-pill">
                    <svg viewBox="0 0 24 24">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span>Sudha Surgical Hospital, Varanasi</span>
                </div>
                <div className="badge-pill"
                    style={{"background":"rgba(46,140,88,0.08)","borderColor":"rgba(46,140,88,0.2)","color":"#2e7d4f"} as React.CSSProperties}>
                    <svg viewBox="0 0 24 24" style={{"stroke":"#2e7d4f"} as React.CSSProperties}>
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    100% Free Entry
                </div>
            </div>

            <div className="free-tag">
                ❤️ No Registration Fee &nbsp;·&nbsp; Walk-in Welcome
            </div>
        </div>
    </div>

    {/*  */}
    <section className="covers-section">
        <div className="wrap">
            <div className="section-head">
                <h2>What This Camp Covers</h2>
                <p>A carefully designed session — informative, free, and deeply useful for every woman and her family
                </p>
            </div>

            <div className="covers-timeline">

                {/*  */}
                <div className="covers-item">
                    <div className="covers-icon-col">
                        <div className="covers-step-num">01</div>
                        <div className="covers-icon-box" style={{"background":"linear-gradient(135deg, #fce8ed, #f9c6d0)"} as React.CSSProperties}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#7a2639" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
                                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                            </svg>
                        </div>
                        <div className="covers-connector"></div>
                    </div>
                    <div className="covers-content-col glass">
                        <div className="covers-tag" style={{"color":"#7a2639","background":"#fce8ed"} as React.CSSProperties}>Free Check-up</div>
                        <h3>Free Preliminary Health Screening</h3>
                        <p>Get a basic health check-up conducted personally by Dr. Divya Singh and her experienced
                            medical team — absolutely free of charge. Early detection is the key to better health
                            outcomes.</p>
                        <div className="covers-points">
                            <span>🩺 Blood Pressure Check</span>
                            <span>⚖️ BMI & Weight Assessment</span>
                            <span>🔬 Basic Gynae Screening</span>
                        </div>
                    </div>
                </div>

                {/*  */}
                <div className="covers-item">
                    <div className="covers-icon-col">
                        <div className="covers-step-num">02</div>
                        <div className="covers-icon-box" style={{"background":"linear-gradient(135deg, #e8f5ec, #c8ecd2)"} as React.CSSProperties}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
                                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                            </svg>
                        </div>
                        <div className="covers-connector"></div>
                    </div>
                    <div className="covers-content-col glass">
                        <div className="covers-tag" style={{"color":"#2e7d4f","background":"#e8f5ec"} as React.CSSProperties}>Expert Talk</div>
                        <h3>PCOS, Hormonal Health & Pregnancy Care</h3>
                        <p>Dr. Divya Singh will lead an easy-to-understand awareness session on the most common yet
                            overlooked women's health concerns — helping you understand your body better and make
                            informed decisions.</p>
                        <div className="covers-points">
                            <span>🔴 PCOS Symptoms & Management</span>
                            <span>🤰 Pregnancy Planning & Care</span>
                            <span>🧬 Hormonal Imbalance Signs</span>
                        </div>
                    </div>
                </div>

                {/*  */}
                <div className="covers-item">
                    <div className="covers-icon-col">
                        <div className="covers-step-num">03</div>
                        <div className="covers-icon-box" style={{"background":"linear-gradient(135deg, #e8f2fb, #c5dff7)"} as React.CSSProperties}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#1d5f9e" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                            </svg>
                        </div>
                        <div className="covers-connector"></div>
                    </div>
                    <div className="covers-content-col glass">
                        <div className="covers-tag" style={{"color":"#1d5f9e","background":"#e8f2fb"} as React.CSSProperties}>Live Q&A</div>
                        <h3>Open Q&A Session with Dr. Divya</h3>
                        <p>A dedicated, open Q&A session where you can ask Dr. Divya Singh directly — no
                            question is too small, no concern too personal. Your doubts deserve real answers from a real
                            expert.</p>
                        <div className="covers-points">
                            <span>💬 Ask Anything Anonymously</span>
                            <span>👩‍⚕️ Direct Expert Answers</span>
                            <span>🤝 Judgment-Free Zone</span>
                        </div>
                    </div>
                </div>

                {/*  */}
                <div className="covers-item last">
                    <div className="covers-icon-col">
                        <div className="covers-step-num">04</div>
                        <div className="covers-icon-box" style={{"background":"linear-gradient(135deg, #fdf3e0, #f9e3b5)"} as React.CSSProperties}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#a07020" stroke-width="2"
                                stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                                <line x1="16" y1="13" x2="8" y2="13"></line>
                                <line x1="16" y1="17" x2="8" y2="17"></line>
                            </svg>
                        </div>
                    </div>
                    <div className="covers-content-col glass">
                        <div className="covers-tag" style={{"color":"#a07020","background":"#fdf3e0"} as React.CSSProperties}>Take-Home</div>
                        <h3>Free Health Guide Booklet</h3>
                        <p>Every attendee will receive a free, printed health guide packed with practical diet tips,
                            lifestyle recommendations, warning signs to watch for, and simple preventive care steps —
                            in
                            easy-to-read language.</p>
                        <div className="covers-points">
                            <span>📋 Diet & Lifestyle Tips</span>
                            <span>⚠️ Warning Signs to Watch</span>
                            <span>📞 Doctor Contact Info</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </section>

    {/*  */}
    <section className="why-section">
        <div className="wrap">
            <div className="section-head">
                <h2>Why Choose This Camp?</h2>
                <p>Here's what makes Dr. Divya Singh's health camp different from the rest</p>
            </div>
            <div className="why-grid">

                <div className="why-card glass">
                    <div className="why-icon" style={{"background":"linear-gradient(135deg, #fce8ed, #f9c6d0)"} as React.CSSProperties}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#7a2639" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                    </div>
                    <h3>100% Free</h3>
                    <p>No hidden charges. No registration fee. Completely free for every woman and family — always.
                    </p>
                </div>

                <div className="why-card glass">
                    <div className="why-icon" style={{"background":"linear-gradient(135deg, #e8f5ec, #c8ecd2)"} as React.CSSProperties}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round">
                            <path
                                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z">
                            </path>
                        </svg>
                    </div>
                    <h3>Expert Doctor</h3>
                    <p>Led personally by Dr. Divya Singh — a trusted Gynecologist & Obstetrician with 10+ years of
                        experience.</p>
                </div>

                <div className="why-card glass">
                    <div className="why-icon" style={{"background":"linear-gradient(135deg, #e8f2fb, #c5dff7)"} as React.CSSProperties}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#1d5f9e" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        </svg>
                    </div>
                    <h3>Safe & Private</h3>
                    <p>A comfortable, judgment-free environment where every woman can openly discuss her health
                        concerns.</p>
                </div>

                <div className="why-card glass">
                    <div className="why-icon" style={{"background":"linear-gradient(135deg, #fdf3e0, #f9e3b5)"} as React.CSSProperties}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#a07020" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                    </div>
                    <h3>Right Information</h3>
                    <p>Get medically accurate, easy-to-understand guidance on PCOS, gynecological health & preventive
                        care.</p>
                </div>
            </div>
        </div>
    </section>

    {/*  */}
    <section>
        <div className="wrap">
            <div className="section-head">
                <h2>Camp Details</h2>
            </div>

            <div className="details-wrapper">
                <div className="detail-row">
                    <div className="detail-item">
                        <div className="ic-wrap">
                            <svg viewBox="0 0 24 24">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                        </div>
                        <div>
                            <div className="label">Date</div>
                            <div className="val">20 July 2026, Sunday</div>
                        </div>
                    </div>
                    <div className="detail-item">
                        <div className="ic-wrap">
                            <svg viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                        </div>
                        <div>
                            <div className="label">Time</div>
                            <div className="val">10:00 AM – 1:00 PM (IST)</div>
                        </div>
                    </div>
                </div>
                <div className="detail-row">
                    <div className="detail-item">
                        <div className="ic-wrap">
                            <svg viewBox="0 0 24 24">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                        </div>
                        <div>
                            <div className="label">Venue</div>
                            <div className="val">Sudha Surgical Multispeciality Hospital, Varanasi</div>
                        </div>
                    </div>
                    <div className="detail-item">
                        <div className="ic-wrap">
                            <svg viewBox="0 0 24 24">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                        </div>
                        <div>
                            <div className="label">Open To</div>
                            <div className="val">All women &amp; families — free entry</div>
                        </div>
                    </div>
                </div>
            </div>

            {/*  */}
            <div className="doctor-strip glass">
                <div className="doctor-avatar">
                    <Image src="/assets/dr_divya.jpeg" width={800} height={800} style={{ width: '100%', height: 'auto', objectFit: 'cover' }} alt="Dr. Divya Singh" priority />
                </div>
                <div className="doctor-strip-content">
                    <h3>Led by Dr. Divya Singh</h3>
                    <p>Gynecologist &amp; Obstetrician — organizing this camp as part of a community outreach
                        initiative
                        to
                        make women's healthcare information more accessible to every woman.</p>
                </div>
            </div>

            {/*  */}
            <div className="info-note">
                <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                This page is for information purposes only. For queries about the camp, please reach out via the contact
                details on our main website.
            </div>

            {/*  */}
            <div style={{"textAlign":"center","padding":"32px 0 64px"} as React.CSSProperties}>
                <Link href="/" style={{"display":"inline-flex","alignItems":"center","gap":"10px","background":"linear-gradient(135deg, var(--rose), var(--rose-dark))","color":"#fff","textDecoration":"none","padding":"16px 36px","borderRadius":"999px","fontFamily":"'Inter', sans-serif","fontSize":"15px","fontWeight":"700","boxShadow":"0 10px 30px rgba(122, 38, 57, 0.28)","transition":"all 0.3s ease"} as React.CSSProperties} onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 16px 40px rgba(122,38,57,0.36)'"
                    onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 10px 30px rgba(122,38,57,0.28)'">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2.5">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
                    Visit Our Website
                </Link>
            </div>
        </div>
    </section>


      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
