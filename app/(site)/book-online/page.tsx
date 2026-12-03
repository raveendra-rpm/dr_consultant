import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { CLINIC_WHATSAPP_URL } from '@/lib/clinicContact';

export const metadata: Metadata = pageMetadata({
  title: "Book Online Consultation | Dr. Divya Singh",
  description: "Book a secure online video consultation with Dr. Divya Singh.",
  path: '/book-online',
});

import Script from 'next/script';
import BookingWizard from '@/components/BookingWizard';

export default function Page() {
  return (
    <>
      {/*  */}
      <BookingWizard />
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
