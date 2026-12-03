'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { loginSchema } from '@/lib/validation';
import { z } from 'zod';

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginForm) {
    setServerError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || 'Login failed');
        return;
      }
      router.push('/admin/bookings');
      router.refresh();
    } catch {
      setServerError('Could not reach the server. Please try again.');
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

        .al-page, .al-page * { box-sizing: border-box; margin: 0; padding: 0; }
        body:has(.al-page) { margin: 0; }

        .al-page {
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
          min-height: 100dvh;
          display: grid;
          place-items: center;
          padding: clamp(16px, 5vw, 48px);
          background:
            radial-gradient(circle at 56px 56px, rgba(255,255,255,0.06) 0 148px, transparent 150px),
            radial-gradient(circle at 97% 96%, rgba(255,255,255,0.05) 0 98px, transparent 100px),
            linear-gradient(145deg, #7a2639 0%, #a83255 55%, #c25078 100%);
        }

        .al-brand {
          margin-bottom: 8px;
          color: #7a2639;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .al-form-box {
          width: 100%;
          max-width: 420px;
          padding: clamp(22px, 5vw, 38px);
          border: 1px solid rgba(122, 38, 57, 0.12);
          border-radius: 22px;
          background: #fff;
          box-shadow: 0 18px 54px rgba(59, 16, 31, 0.2);
        }

        .al-heading {
          font-size: 22px;
          font-weight: 700;
          color: #1a1a2e;
          letter-spacing: -0.4px;
          margin-bottom: 4px;
        }

        .al-subheading {
          font-size: 13px;
          color: #8a8fa8;
          margin-bottom: 28px;
          font-weight: 400;
        }

        .al-field {
          margin-bottom: 16px;
        }

        .al-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: #4a4f68;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .al-input-wrap {
          position: relative;
        }

        .al-input {
          width: 100%;
          background: #f7f8fc;
          border: 1.5px solid #e8eaf0;
          border-radius: 10px;
          padding: 11px 14px 11px 38px;
          font-size: 13px;
          color: #1a1a2e;
          outline: none;
          transition: all 0.2s;
          font-family: 'Inter', sans-serif;
        }

        .al-input::placeholder { color: #b5b9cc; }

        .al-input:focus {
          border-color: #7a2639;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(122, 38, 57, 0.08);
        }

        .al-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #b5b9cc;
          pointer-events: none;
          transition: color 0.2s;
          display: flex;
        }

        .al-input:focus ~ .al-icon { color: #7a2639; }

        .al-pw-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #b5b9cc;
          padding: 2px;
          display: flex;
          align-items: center;
          transition: color 0.2s;
        }

        .al-pw-toggle:hover { color: #7a2639; }

        .al-err {
          font-size: 11px;
          color: #e0294a;
          margin-top: 4px;
        }

        .al-server-err {
          background: #fff0f3;
          border: 1px solid #fbbccb;
          border-radius: 8px;
          padding: 10px 13px;
          font-size: 12px;
          color: #c0203c;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .al-btn {
          width: 100%;
          background: linear-gradient(135deg, #7a2639, #a83255);
          border: none;
          border-radius: 10px;
          padding: 12px 20px;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          font-family: 'Inter', sans-serif;
          margin-top: 4px;
          box-shadow: 0 4px 16px rgba(122, 38, 57, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .al-btn:hover:not(:disabled) {
          box-shadow: 0 8px 24px rgba(122, 38, 57, 0.38);
          transform: translateY(-1px);
        }

        .al-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

        .al-spinner {
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .al-footer {
          text-align: center;
          font-size: 11px;
          color: #c0c4d6;
          margin-top: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

      `}</style>

      <main className="al-page">
        <div className="al-form-box">
          <p className="al-brand">Management Console</p>
          <h1 className="al-heading">Sign in</h1>
          <p className="al-subheading">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="al-field">
              <label className="al-label" htmlFor="admin-email">Email</label>
              <div className="al-input-wrap">
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  {...register('email')}
                  className="al-input"
                  placeholder="admin@example.com"
                />
                <span className="al-icon">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
              </div>
              {errors.email && <p className="al-err">{errors.email.message}</p>}
            </div>

            <div className="al-field">
              <label className="al-label" htmlFor="admin-password">Password</label>
              <div className="al-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className="al-input"
                  placeholder="••••••••"
                  style={{ paddingRight: '38px' }}
                />
                <span className="al-icon">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <button type="button" className="al-pw-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword
                    ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                    : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  }
                </button>
              </div>
              {errors.password && <p className="al-err">{errors.password.message}</p>}
            </div>

            {serverError && (
              <div className="al-server-err">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                {serverError}
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="al-btn">
              {isSubmitting ? (
                <><span className="al-spinner" /> Verifying...</>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="al-footer">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            SSL encrypted · Access restricted
          </div>
        </div>
      </main>
    </>
  );
}
