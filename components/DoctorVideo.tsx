'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useLanguage } from './LanguageProvider';

export default function DoctorVideo({ videoUrl }: { videoUrl?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();

  const title = t('Meet Dr. Divya Singh', 'डॉ. दिव्या सिंह से मिलें');

  function openVideo() {
    dialogRef.current?.showModal();
    setIsOpen(true);
  }

  return (
    <>
      <button type="button" className="about-video-thumb" aria-haspopup="dialog" onClick={openVideo}>
        <span className="avt-thumbnail" aria-hidden="true">
          <Image src="/assets/dr_divya.jpeg" width={70} height={70} alt="" />
          <span className="avt-overlay">
            <span className="avt-play-btn"><i className="fas fa-play" /></span>
          </span>
        </span>
        <span className="avt-info">
          <span className="avt-label">
            <i className="fas fa-video" aria-hidden="true" /> {t('Watch Video', 'वीडियो देखें')}
          </span>
          <span className="avt-title">{title}</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        className="doctor-video-dialog"
        aria-label={title}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="video-modal-box">
          <button
            type="button"
            className="video-modal-close"
            aria-label={t('Close video', 'वीडियो बंद करें')}
            onClick={() => dialogRef.current?.close()}
          >
            <i className="fas fa-times" aria-hidden="true" />
          </button>
          {isOpen && videoUrl ? (
            <div className="video-modal-inner">
              <iframe
                src={videoUrl}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="doctor-video-unavailable">
              {t('The introduction video is currently unavailable.', 'परिचय वीडियो फिलहाल उपलब्ध नहीं है।')}
            </p>
          )}
          <p className="video-modal-caption">
            <i className="fas fa-user-md" aria-hidden="true" />{' '}
            {t(
              'Dr. Divya Singh — Gynaecologist & Fertility Specialist, Varanasi',
              'डॉ. दिव्या सिंह — स्त्री रोग एवं फर्टिलिटी विशेषज्ञ, वाराणसी',
            )}
          </p>
        </div>
      </dialog>
    </>
  );
}
