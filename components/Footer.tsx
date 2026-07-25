import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <Link href="/privacy">Privacy Policy</Link>
        <span>|</span>
        <Link href="/terms">Terms &amp; Conditions</Link>
        <span>|</span>
        <Link href="/refund">Refund &amp; Cancellation</Link>
      </div>
      <div className="footer-bottom-bar">
        <p>&copy; 2026 Dr. Divya Singh. All Rights Reserved. | Designed by <a href="https://sarthaktech.co.in/" target="_blank" rel="noopener noreferrer">Sarthak Tech</a></p>
      </div>
    </footer>
  );
}
