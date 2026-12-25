'use client';

import React, { useEffect, useRef, useState } from 'react';
import { preconnect } from 'react-dom';

interface LaunchTourProps {
  name: string;
  url: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Opens a live tour in a full-screen overlay. Nothing from the tour is requested
 * until the visitor asks for it. Without JavaScript, or on a modified click,
 * this is an ordinary link to the tour.
 */
export const LaunchTour: React.FC<LaunchTourProps> = ({ name, url, className, children }) => {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const warmUp = () => preconnect(new URL(url).origin);

  const handleClick = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    e.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <a
        href={url}
        target="_blank"
        rel="noopener"
        className={className}
        onClick={handleClick}
        onPointerEnter={warmUp}
        onFocus={warmUp}
      >
        {children}
      </a>
      {open && (
        <dialog ref={dialogRef} className="t-dialog" aria-label={`${name} live tour`} onClose={() => setOpen(false)}>
          <div className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
            <span className="truncate text-base font-medium">{name}</span>
            <div className="flex shrink-0 items-center gap-2">
              <a href={url} target="_blank" rel="noopener" className="hidden px-3 py-2 text-[15px] text-[#aeb3a8] hover:text-[#f4f0e5] sm:block">
                Open in a new tab
              </a>
              <button type="button" onClick={() => dialogRef.current?.close()} className="t-btn t-btn-line t-btn-sm">
                Leave tour
              </button>
            </div>
          </div>
          <iframe
            src={url}
            title={`${name} virtual tour`}
            allow="autoplay; fullscreen; microphone; accelerometer; gyroscope"
            className="w-full flex-1 border-0"
          />
        </dialog>
      )}
    </>
  );
};
