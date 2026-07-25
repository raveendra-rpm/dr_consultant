import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Patient Login | Dr. Divya Singh",
  description: "Login to access your reports and consultation history.",
  openGraph: {
    title: "Patient Login | Dr. Divya Singh",
    description: "Login to access your reports and consultation history.",
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Patient Login | Dr. Divya Singh",
    description: "Login to access your reports and consultation history.",
  }
};

import Script from 'next/script';

export default function Page() {
  return (
    <>
      <div className="auth-card">

        {/*  */}
        <div className="card-header">
            <Link href="/" className="back-link"><i className="fas fa-arrow-left"></i> Back</Link>
            <Link href="/" className="brand-logo">Dr. Divya <span>Singh</span></Link>
            <p>MBBS, MS, FMAS — Gynaecologist & Fertility Specialist</p>
        </div>

        {/*  */}
        <div className="card-body">

            {/*  */}
            <div className="auth-tabs">
                <button className="auth-tab active" id="tab-login" onclick="switchTab('login')">Login</button>
                <button className="auth-tab" id="tab-register" onclick="switchTab('register')">New Patient</button>
            </div>

            {/*  */}
            <div className="auth-panel active" id="panel-login">
                <p className="panel-title">Welcome Back 👋</p>
                <p className="panel-sub">Access your consultations & prescriptions</p>

                <form onsubmit="return false;">
                    <div className="auth-field">
                        <label htmlFor="login-email">Email or Phone</label>
                        <div className="input-wrap">
                            <i className="fas fa-user field-icon"></i>
                            <input type="text" id="login-email" placeholder="Enter email or phone" autocomplete="username" required />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-pwd">Password</label>
                        <div className="input-wrap">
                            <i className="fas fa-lock field-icon"></i>
                            <input type="password" id="login-pwd" placeholder="Enter your password" autocomplete="current-password" required />
                            <button type="button" className="pwd-toggle" onclick="togglePwd('login-pwd', this)">
                                <i className="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>

                    <div className="auth-meta-row">
                        <label className="remember-label">
                            <input type="checkbox" /> Remember me
                        </label>
                        <Link href="#" className="forgot-link">Forgot Password?</Link>
                    </div>

                    <button type="submit" className="auth-submit">
                        <i className="fas fa-sign-in-alt"></i> Login
                    </button>
                </form>

                <div className="auth-switch">
                    First visit? <Link href="#" onclick="switchTab('register'); return false;">Create an account</Link>
                </div>
            </div>

            {/*  */}
            <div className="auth-panel" id="panel-register">
                <p className="panel-title">Create Account ✨</p>
                <p className="panel-sub">Register to book appointments online</p>

                <form onsubmit="return false;">
                    <div className="auth-field">
                        <label htmlFor="reg-name">Full Name</label>
                        <div className="input-wrap">
                            <i className="fas fa-user field-icon"></i>
                            <input type="text" id="reg-name" placeholder="Enter your full name" required />
                        </div>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="reg-email">Email or Phone</label>
                        <div className="input-wrap">
                            <i className="fas fa-envelope field-icon"></i>
                            <input type="text" id="reg-email" placeholder="Enter email or phone" autocomplete="username" required />
                        </div>
                    </div>

                    <div className="auth-field" style={{"marginBottom":"22px"} as React.CSSProperties}>
                        <label htmlFor="reg-pwd">Create Password</label>
                        <div className="input-wrap">
                            <i className="fas fa-lock field-icon"></i>
                            <input type="password" id="reg-pwd" placeholder="Minimum 8 characters" autocomplete="new-password" required />
                            <button type="button" className="pwd-toggle" onclick="togglePwd('reg-pwd', this)">
                                <i className="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="auth-submit">
                        <i className="fas fa-user-plus"></i> Create Account
                    </button>
                </form>

                <p className="auth-notice">
                    By registering you agree to our
                    <Link href="/privacy">Privacy Policy</Link> &
                    <Link href="/terms">Terms</Link>.
                </p>

                <div className="auth-switch">
                    Already registered? <Link href="#" onclick="switchTab('login'); return false;">Login here</Link>
                </div>
            </div>

        </div>
    </div>

    

      <Script src="/script.js" strategy="lazyOnload" />
    </>
  );
}
