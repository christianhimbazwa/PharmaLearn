import React from 'react';

export const BowlOfHygieia = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Detailed Bowl reflecting the engraving style */}
    <path d="M20 35C20 35 25 55 50 55C75 55 80 35 80 35" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M15 35H85" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    <path d="M50 55V85" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    <path d="M35 85H65" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    
    {/* Detailed Snake wrapping around - classic engraving style */}
    <path d="M72 18C72 18 80 12 75 8C70 4 60 10 55 20C50 30 55 40 65 40C75 40 80 50 75 60C70 70 50 70 40 60C30 50 35 40 45 35C55 30 65 35 65 35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
    <path d="M72 18L75 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="73" cy="17" r="1" fill="currentColor"/>
  </svg>
);

export const GoogleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} xmlns="http://www.w3.org/2000/svg">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    <path fill="none" d="M0 0h48v48H0z"/>
  </svg>
);
