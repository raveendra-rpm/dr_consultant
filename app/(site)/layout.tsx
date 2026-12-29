import Script from 'next/script';
import '../style.css';
import '../google-translate.css';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ScriptRunner from '../../components/ScriptRunner';
import GoToTopButton from '../../components/GoToTopButton';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <GoToTopButton />
      <Script src="/script.js" strategy="lazyOnload" />
      <Script src="/google-translate.js" strategy="afterInteractive" />
      <ScriptRunner />
    </>
  );
}
