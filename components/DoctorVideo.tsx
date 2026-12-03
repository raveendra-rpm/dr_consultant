'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

const title = 'Meet Dr. Divya Singh';

export default function DoctorVideo({ videoUrl }: { videoUrl?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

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
          <span className="avt-label"><i className="fas fa-video" aria-hidden="true" /> Watch Video</span>
          <span className="avt-title">{title}</span>
          <span className="avt-duration">~60 sec introduction</span>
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
            aria-label="Close video"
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
            <p className="doctor-video-unavailable">The introduction video is currently unavailable.</p>
          )}
          <p className="video-modal-caption">
            <i className="fas fa-user-md" aria-hidden="true" /> Dr. Divya Singh — Gynaecologist &amp; Fertility Specialist, Varanasi
          </p>
        </div>
      </dialog>
    </>
  );
}
