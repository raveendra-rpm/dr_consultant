'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from './LanguageProvider';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isHindi, t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  };

  const closeMenu = () => {
    if (isOpen) {
      setIsOpen(false);
      document.body.style.overflow = '';
    }
  };

  return (
    <nav
      className="navbar"
      style={{ boxShadow: scrolled ? '0 5px 25px rgba(0,0,0,0.12)' : '0 2px 15px rgba(0,0,0,0.05)' }}
    >
      <div className="container nav-container">
        <Link href="/" className="logo notranslate" translate="no" onClick={closeMenu}>
          {isHindi ? (
            <>
              डॉ. दिव्या <span>सिंह</span>
            </>
          ) : (
            <>
              Dr. Divya <span>Singh</span>
            </>
          )}
        </Link>
        <ul className={`nav-links ${isOpen ? 'active' : ''}`}>
          <li><Link href="/#home" onClick={closeMenu}>{t('Home', 'होम')}</Link></li>
          <li><Link href="/#about" onClick={closeMenu}>{t('About', 'परिचय')}</Link></li>
          <li><Link href="/#expertise" onClick={closeMenu}>{t('Expertise', 'विशेषज्ञता')}</Link></li>
          <li><Link href="/#process" onClick={closeMenu}>{t('Consult Online', 'ऑनलाइन परामर्श')}</Link></li>
          <li><Link href="/#awards" onClick={closeMenu}>{t('Awards', 'सम्मान')}</Link></li>
          <li><Link href="/book-online" onClick={closeMenu}>{t('Contact Us', 'संपर्क करें')}</Link></li>
          <li id="language-selector-container" style={{ listStyle: 'none' }}></li>
        </ul>
        <div className="nav-actions">
          <div className="hamburger" onClick={toggleMenu}>
            <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </div>
        </div>
      </div>
    </nav>
  );
}
